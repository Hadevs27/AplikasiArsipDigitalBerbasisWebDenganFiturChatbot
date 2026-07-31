import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/src/db";
import { aiLogs, chatbotLogs, suratKeluar, suratMasuk } from "@/src/db/schema";
import { getActiveFallbackChain } from "@/src/lib/ai/fallback-chain";
import { requireUser } from "@/src/lib/session";

const inputSchema = z.object({
  message: z.string().trim().min(2).max(2000),
});

export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth.response) return auth.response;

  try {
    const { message } = inputSchema.parse(await request.json());
    const [incoming, outgoing] = await Promise.all([
      db.select().from(suratMasuk).orderBy(desc(suratMasuk.createdAt)).limit(20),
      db.select().from(suratKeluar).orderBy(desc(suratKeluar.createdAt)).limit(20),
    ]);
    const archiveContext = [
      ...incoming.map(
        (item) =>
          `Surat Masuk | ${item.nomorSurat} | ${item.perihal} | ${item.pengirim} | ${item.status} | ${item.tanggalSurat}`,
      ),
      ...outgoing.map(
        (item) =>
          `Surat Keluar | ${item.nomorSurat} | ${item.perihal} | ${item.tujuan} | ${item.status} | ${item.tanggalSurat}`,
      ),
    ].join("\n");
    const chain = await getActiveFallbackChain();
    const aiResult = await chain.execute(message, archiveContext);
    
    // Log for general chat history (legacy compatibility)
    await db.insert(chatbotLogs).values({
      userId: auth.user.id,
      question: message,
      answer: aiResult.answer,
      model: aiResult.model,
    });
    
    // Log specifically for AI Monitoring
    await db.insert(aiLogs).values({
      userId: auth.user.id,
      providerName: aiResult.providerName,
      modelName: aiResult.model,
      question: message,
      answer: aiResult.answer,
      responseTime: aiResult.responseTime,
      tokensUsed: aiResult.tokensUsed,
      error: aiResult.error,
    });
    
    return NextResponse.json({ answer: aiResult.answer, source: aiResult.model });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Chatbot tidak dapat memproses pertanyaan.",
      },
      { status: 502 },
    );
  }
}


