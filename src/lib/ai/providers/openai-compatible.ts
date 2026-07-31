import { IAIProvider, AIProviderResponse, SYSTEM_PROMPT, buildPrompt } from "../types";
import { env } from "@/src/lib/env";

export class OpenAICompatibleProvider implements IAIProvider {
  constructor(
    public providerName: string,
    public providerType: string,
    private apiKey: string,
    private endpoint: string,
    private modelName: string
  ) {}

  async generateResponse(question: string, archiveContext: string): Promise<AIProviderResponse> {
    const startTime = Date.now();
    try {
      if (!this.apiKey) {
        throw new Error("API key belum dikonfigurasi.");
      }
      if (!this.endpoint) {
        throw new Error("Endpoint API belum dikonfigurasi.");
      }
      if (!this.modelName) {
        throw new Error("Nama model AI belum dikonfigurasi.");
      }

      const prompt = buildPrompt(question, archiveContext);
      const endpoint = this.endpoint
        .trim()
        .replace(/\/+$/, "")
        .replace(/\/chat\/completions$/, "");

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      };

      if (this.providerType === "openrouter") {
        headers["HTTP-Referer"] = env.BETTER_AUTH_URL || "http://localhost:3000";
        headers["X-Title"] = "SIPADU Disnaker";
      }

      const response = await fetch(`${endpoint}/chat/completions`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          model: this.modelName,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: prompt },
          ],
          temperature: 0.2,
          ...(this.providerType === "zai" ||
          this.providerType === "chatzai" ||
          endpoint.includes("api.z.ai")
            ? {
                thinking: { type: "disabled" },
                chat_template_kwargs: { enable_thinking: false },
              }
            : {}),
        }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`API error: ${response.status} ${errorData}`);
      }

      const data = await response.json();
      const answer = data.choices?.[0]?.message?.content;
      const tokensUsed = data.usage?.total_tokens;

      if (!answer) {
        throw new Error("API tidak menghasilkan jawaban.");
      }

      return {
        answer,
        model: this.modelName,
        providerName: this.providerName,
        responseTime: Date.now() - startTime,
        tokensUsed,
      };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      throw new Error(`${this.providerName} Error: ${message}`);
    }
  }
}
