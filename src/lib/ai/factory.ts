import { IAIProvider } from "./types";
import { GeminiProvider } from "./providers/gemini";
import { OpenAICompatibleProvider } from "./providers/openai-compatible";
import { FAQProvider } from "./providers/faq";
import { decrypt } from "../encryption";

const DEFAULT_ENDPOINTS: Record<string, string> = {
  deepseek: "https://api.deepseek.com",
  openai: "https://api.openai.com/v1",
  openrouter: "https://openrouter.ai/api/v1",
  groq: "https://api.groq.com/openai/v1",
  zai: "https://api.z.ai/api/paas/v4",
  chatzai: "https://api.z.ai/api/paas/v4",
};

const DEFAULT_MODELS: Record<string, string> = {
  deepseek: "deepseek-chat",
  gemini: "gemini-2.0-flash",
  zai: "glm-4.5-flash",
  chatzai: "glm-4.5-flash",
};

export function createProviderInstance(providerData: {
  providerName: string;
  providerType: string;
  apiKey: string | null;
  endpoint: string | null;
  modelName: string | null;
}): IAIProvider | null {
  const { providerName, providerType, apiKey, endpoint, modelName } = providerData;
  const decryptedKey = apiKey ? decrypt(apiKey) : "";

  switch (providerType) {
    case "gemini":
      return new GeminiProvider(
        providerName,
        providerType,
        decryptedKey,
        modelName || DEFAULT_MODELS.gemini,
      );
    case "openai":
    case "openrouter":
    case "groq":
    case "deepseek":
    case "zai":
    case "chatzai":
      return new OpenAICompatibleProvider(
        providerName,
        providerType,
        decryptedKey,
        endpoint || DEFAULT_ENDPOINTS[providerType],
        modelName || DEFAULT_MODELS[providerType] || ""
      );
    case "faq":
      return new FAQProvider();
    default:
      return null;
  }
}
