import { GoogleGenAI } from "@google/genai";
import { IAIProvider, AIProviderResponse, SYSTEM_PROMPT, buildPrompt } from "../types";

export class GeminiProvider implements IAIProvider {
  private ai: GoogleGenAI;
  
  constructor(
    public providerName: string,
    public providerType: string,
    private apiKey: string,
    private modelName: string
  ) {
    this.ai = new GoogleGenAI({ apiKey: this.apiKey });
  }

  async generateResponse(question: string, archiveContext: string): Promise<AIProviderResponse> {
    const startTime = Date.now();
    try {
      if (!this.apiKey) {
        throw new Error("API key Gemini belum dikonfigurasi.");
      }

      const response = await this.ai.models.generateContent({
        model: this.modelName || "gemini-2.0-flash",
        contents: [
          {
            role: "user",
            parts: [{ text: buildPrompt(question, archiveContext) }],
          },
        ],
        config: {
          systemInstruction: SYSTEM_PROMPT,
          temperature: 0.2,
        },
      });

      if (!response.text) {
        throw new Error("Gemini API tidak mengembalikan teks.");
      }

      return {
        answer: response.text,
        model: this.modelName || "gemini-2.0-flash",
        providerName: this.providerName,
        responseTime: Date.now() - startTime,
      };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      throw new Error(`Gemini Error: ${message}`);
    }
  }
}
