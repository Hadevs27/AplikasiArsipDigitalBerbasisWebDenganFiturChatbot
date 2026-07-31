export interface AIProviderResponse {
  answer: string;
  model: string;
  providerName: string;
  tokensUsed?: number;
  responseTime?: number;
  error?: string;
}

export interface IAIProvider {
  providerName: string;
  providerType: string;
  generateResponse(question: string, archiveContext: string): Promise<AIProviderResponse>;
}

export const SYSTEM_PROMPT =
  "Anda adalah Asisten SIPADU Disnaker Kabupaten Tangerang. Jawab dalam bahasa Indonesia yang ringkas, formal, dan faktual. Gunakan data arsip yang diberikan bila relevan. Anda hanya boleh membantu penggunaan aplikasi dan pencarian informasi arsip. Jangan menyatakan telah menghapus, mengubah, menyetujui surat, atau mengubah konfigurasi.";

export function buildPrompt(question: string, archiveContext: string) {
  return [
    "Pertanyaan pengguna:",
    question,
    "",
    "Data arsip yang relevan:",
    archiveContext || "Tidak ada arsip yang cocok.",
  ].join("\n");
}
