import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/src/db";
import { aiProviders } from "@/src/db/schema";
import { encrypt } from "@/src/lib/encryption";
import { requireUser } from "@/src/lib/session";

const MASK_PREFIX = "************";
const emptyStringToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;
const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Terjadi kesalahan tidak diketahui.";

const patchSchema = z.object({
  providerName: z.string().min(1).optional(),
  providerType: z
    .enum([
      "gemini",
      "openai",
      "openrouter",
      "groq",
      "deepseek",
      "zai",
      "chatzai",
      "faq",
      "default",
    ])
    .optional(),
  apiKey: z.preprocess(emptyStringToUndefined, z.string().optional()),
  endpoint: z.preprocess(emptyStringToUndefined, z.string().url().optional()),
  modelName: z.preprocess(emptyStringToUndefined, z.string().optional()),
  isActive: z.boolean().optional(),
  isDefault: z.boolean().optional(),
});

type ProviderUpdate = Partial<typeof aiProviders.$inferInsert>;

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    const input = patchSchema.parse(await request.json());
    const updateData: ProviderUpdate = { ...input, updatedAt: new Date() };

    if (input.apiKey?.startsWith(MASK_PREFIX)) {
      delete updateData.apiKey;
    } else if (input.apiKey) {
      updateData.apiKey = encrypt(input.apiKey);
    } else {
      delete updateData.apiKey;
    }

    if (updateData.isDefault === true) {
      await db.update(aiProviders).set({ isDefault: false });
    }

    const [updated] = await db
      .update(aiProviders)
      .set(updateData)
      .where(eq(aiProviders.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Provider tidak ditemukan." },
        { status: 404 },
      );
    }

    return NextResponse.json(updated);
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 400 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    await db.delete(aiProviders).where(eq(aiProviders.id, id));
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 400 });
  }
}
