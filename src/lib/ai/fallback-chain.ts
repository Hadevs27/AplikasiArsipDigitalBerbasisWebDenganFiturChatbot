import { IAIProvider, AIProviderResponse } from "./types";
import { createProviderInstance } from "./factory";
import { FAQProvider } from "./providers/faq";
import { db } from "@/src/db";
import { aiProviders } from "@/src/db/schema";
import { env } from "@/src/lib/env";
import { decrypt, encrypt } from "@/src/lib/encryption";
import { eq } from "drizzle-orm";

export class FallbackChain {
  private providers: IAIProvider[] = [];

  constructor(providers: IAIProvider[]) {
    this.providers = providers;
  }

  async execute(question: string, archiveContext: string): Promise<AIProviderResponse> {
    const errors: string[] = [];

    for (const provider of this.providers) {
      try {
        console.log(`[AI Fallback Chain] Mencoba menggunakan provider: ${provider.providerName}`);
        const response = await provider.generateResponse(question, archiveContext);
        return response;
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error(`[AI Fallback Chain] Gagal menggunakan ${provider.providerName}:`, message);
        errors.push(`${provider.providerName}: ${message}`);
      }
    }

    // Jika seluruh rantai gagal (termasuk FAQ)
    return {
      answer: "Maaf, seluruh layanan AI sedang tidak tersedia saat ini. Error detail: " + errors.join(" | "),
      model: "default-response",
      providerName: "Fallback Chain",
    };
  }
}

export async function getActiveFallbackChain(): Promise<FallbackChain> {
  // Ambil semua provider yang aktif dari database
  const activeProvidersData = await db
    .select()
    .from(aiProviders)
    .where(eq(aiProviders.isActive, true));

  // Pisahkan default provider
  const defaultProviderData = activeProvidersData.find(p => p.isDefault);
  
  // Urutkan fallback: default diutamakan, lalu urutan tertentu (gemini -> openrouter -> groq -> openai -> deepseek)
  const orderList = ["zai", "chatzai", "deepseek", "gemini", "openrouter", "groq", "openai"];
  
  const fallbackProvidersData = activeProvidersData
    .filter(p => !p.isDefault)
    .sort((a, b) => {
      const idxA = orderList.indexOf(a.providerType);
      const idxB = orderList.indexOf(b.providerType);
      if (idxA === -1 && idxB === -1) return 0;
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });

  const chainData = [];
  if (defaultProviderData) chainData.push(defaultProviderData);
  chainData.push(...fallbackProvidersData);

  const chainInstances: IAIProvider[] = [];
  for (const data of chainData) {
    const instance = createProviderInstance(data);
    if (instance) chainInstances.push(instance);
  }

  const envApiKey = env.DEEPSEEK_API_KEY || env.FALLBACK_API_KEY;
  if (envApiKey) {
    const envEndpoint = env.DEEPSEEK_BASE_URL || env.FALLBACK_BASE_URL || "https://api.deepseek.com";
    const envModel = env.DEEPSEEK_MODEL || env.FALLBACK_MODEL || "deepseek-chat";
    const hasSameEnvProvider = chainData.some((provider) => {
      const endpoint =
        provider.endpoint ||
        (provider.providerType === "zai" || provider.providerType === "chatzai"
          ? "https://api.z.ai/api/paas/v4"
          : "https://api.deepseek.com");
      const model =
        provider.modelName ||
        (provider.providerType === "zai" || provider.providerType === "chatzai"
          ? "glm-4.5-flash"
          : "deepseek-chat");
      return endpoint === envEndpoint && model === envModel && decrypt(provider.apiKey || "") === envApiKey;
    });

    if (hasSameEnvProvider) {
      chainInstances.push(new FAQProvider());
      return new FallbackChain(chainInstances);
    }

    const envProviderType = envEndpoint.includes("api.z.ai") ? "zai" : "deepseek";
    const envProvider = createProviderInstance({
      providerName: envProviderType === "zai" ? "ChatzAI Env" : "DeepSeek Env",
      providerType: envProviderType,
      apiKey: encrypt(envApiKey),
      endpoint: envEndpoint,
      modelName: envModel,
    });

    if (envProvider) chainInstances.push(envProvider);
  }

  // Tambahkan FAQ Provider sebagai fallback terakhir yang sangat andal
  chainInstances.push(new FAQProvider());

  return new FallbackChain(chainInstances);
}
