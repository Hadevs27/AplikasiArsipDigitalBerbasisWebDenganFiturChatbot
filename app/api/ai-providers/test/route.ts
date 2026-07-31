import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/src/db";
import { aiProviders } from "@/src/db/schema";
import { createProviderInstance } from "@/src/lib/ai/factory";
import { decrypt, encrypt } from "@/src/lib/encryption";
import { requireUser } from "@/src/lib/session";

const MASK_PREFIX = "************";
const emptyStringToNull = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? null : value;
const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Terjadi kesalahan tidak diketahui.";

const testSchema = z.object({
  id: z.string().uuid().optional(),
  providerName: z.string().min(1),
  providerType: z.enum([
    "gemini",
    "openai",
    "openrouter",
    "groq",
    "deepseek",
    "zai",
    "chatzai",
    "faq",
    "default",
  ]),
  apiKey: z.preprocess(emptyStringToNull, z.string().optional().nullable()),
  endpoint: z.preprocess(emptyStringToNull, z.string().url().optional().nullable()),
  modelName: z.preprocess(emptyStringToNull, z.string().optional().nullable()),
});

async function resolveApiKey(input: z.infer<typeof testSchema>) {
  if (input.apiKey && !input.apiKey.startsWith(MASK_PREFIX)) {
    return input.apiKey;
  }

  if (!input.id) {
    return input.apiKey || "";
  }

  const [saved] = await db
    .select()
    .from(aiProviders)
    .where(eq(aiProviders.id, input.id))
    .limit(1);

  return saved?.apiKey ? decrypt(saved.apiKey) : "";
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth.response) return auth.response;

  try {
    const input = testSchema.parse(await request.json());
    const apiKey = await resolveApiKey(input);
    const provider = createProviderInstance({
      providerName: input.providerName,
      providerType: input.providerType,
      apiKey: apiKey ? encrypt(apiKey) : null,
      endpoint: input.endpoint ?? null,
      modelName: input.modelName ?? null,
    });

    if (!provider) {
      throw new Error("Tipe provider tidak didukung.");
    }

    const response = await provider.generateResponse(
      "Ini adalah pesan tes. Balas dengan 'Koneksi Berhasil' saja.",
      "Test Archive",
    );

    return NextResponse.json({
      success: true,
      response: response.answer,
      timeMs: response.responseTime,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: getErrorMessage(error) },
      { status: 400 },
    );
  }
}
