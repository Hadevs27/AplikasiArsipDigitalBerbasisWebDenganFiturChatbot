import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/src/db";
import { aiProviders } from "@/src/db/schema";
import { decrypt, encrypt } from "@/src/lib/encryption";
import { requireUser } from "@/src/lib/session";

const MASK_PREFIX = "************";
const emptyStringToNull = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? null : value;
const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Terjadi kesalahan tidak diketahui.";

const providerSchema = z.object({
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
  endpoint: z.preprocess(
    emptyStringToNull,
    z.string().url().optional().nullable(),
  ),
  modelName: z.preprocess(emptyStringToNull, z.string().optional().nullable()),
  isActive: z.boolean().default(true),
  isDefault: z.boolean().default(false),
});

export async function GET() {
  const auth = await requireUser();
  if (auth.response) return auth.response;

  const providers = await db.select().from(aiProviders);
  const maskedProviders = providers.map((provider) => {
    const decrypted = provider.apiKey ? decrypt(provider.apiKey) : "";

    return {
      ...provider,
      apiKey: decrypted ? `${MASK_PREFIX}${decrypted.slice(-4)}` : "",
    };
  });

  return NextResponse.json(maskedProviders);
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth.response) return auth.response;

  try {
    const data = providerSchema.parse(await request.json());
    const encryptedKey = data.apiKey ? encrypt(data.apiKey) : null;

    if (data.isDefault) {
      await db.update(aiProviders).set({ isDefault: false });
    }

    const [inserted] = await db
      .insert(aiProviders)
      .values({
        providerName: data.providerName,
        providerType: data.providerType,
        apiKey: encryptedKey,
        endpoint: data.endpoint,
        modelName: data.modelName,
        isActive: data.isActive,
        isDefault: data.isDefault,
      })
      .returning();

    return NextResponse.json(inserted);
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 400 });
  }
}
