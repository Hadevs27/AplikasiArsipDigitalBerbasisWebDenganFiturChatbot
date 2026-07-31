import { z } from "zod";


const emptyToUndefined = (value: unknown) => {
  if (typeof value === "string" && value.trim() === "") return undefined;
  return value;
};

const requiredEnv = z.preprocess(emptyToUndefined, z.string().min(1));
const optionalEnv = z.preprocess(emptyToUndefined, z.string().min(1).optional());

const serverEnvSchema = z.object({
  DATABASE_URL: requiredEnv,
  BETTER_AUTH_SECRET: requiredEnv,
  BETTER_AUTH_URL: z.preprocess(emptyToUndefined, z.string().url()),
  ENCRYPTION_SECRET: requiredEnv,
  CLOUDINARY_CLOUD_NAME: requiredEnv,
  CLOUDINARY_API_KEY: requiredEnv,
  CLOUDINARY_API_SECRET: requiredEnv,
  GEMINI_API_KEY: optionalEnv,
  GEMINI_MODEL: optionalEnv,
  DEEPSEEK_API_KEY: optionalEnv,
  DEEPSEEK_BASE_URL: optionalEnv,
  DEEPSEEK_MODEL: optionalEnv,
  FALLBACK_API_KEY: optionalEnv,
  FALLBACK_BASE_URL: optionalEnv,
  FALLBACK_MODEL: optionalEnv,
});

export const env = serverEnvSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
  ENCRYPTION_SECRET: process.env.ENCRYPTION_SECRET,
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  GEMINI_MODEL: process.env.GEMINI_MODEL,
  DEEPSEEK_API_KEY: process.env.DEEPSEEK_API_KEY,
  DEEPSEEK_BASE_URL: process.env.DEEPSEEK_BASE_URL,
  DEEPSEEK_MODEL: process.env.DEEPSEEK_MODEL,
  FALLBACK_API_KEY: process.env.FALLBACK_API_KEY,
  FALLBACK_BASE_URL: process.env.FALLBACK_BASE_URL,
  FALLBACK_MODEL: process.env.FALLBACK_MODEL,
});
