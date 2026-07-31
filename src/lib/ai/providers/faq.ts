import { IAIProvider, AIProviderResponse } from "../types";

export class FAQProvider implements IAIProvider {
  providerName = "FAQ Knowledge Base";
  providerType = "faq";

  async generateResponse(question: string, archiveContext: string): Promise<AIProviderResponse> {
    const startTime = Date.now();
    
    // Sangat sederhana: cari kata kunci persis dari archiveContext.
    // Asumsi: Jika AI sepenuhnya gagal, ini akan digunakan.
    
    const keywords = question.toLowerCase().split(" ").filter(w => w.length > 3);
    const lines = archiveContext.split("\n");
    const matchedLines = [];

    for (const line of lines) {
      if (keywords.some(kw => line.toLowerCase().includes(kw))) {
        matchedLines.push(line);
      }
    }

    let answer = "";
    if (matchedLines.length > 0) {
      answer = `(Mode Fallback Lokal)\nBerikut adalah beberapa arsip yang mungkin terkait dengan pertanyaan Anda:\n- ${matchedLines.slice(0, 5).join("\n- ")}`;
    } else {
      answer = "Maaf, seluruh layanan AI sedang tidak tersedia saat ini dan tidak ada arsip spesifik yang cocok dengan kata kunci Anda.";
    }

    return {
      answer,
      model: "local-search",
      providerName: this.providerName,
      responseTime: Date.now() - startTime,
    };
  }
}
