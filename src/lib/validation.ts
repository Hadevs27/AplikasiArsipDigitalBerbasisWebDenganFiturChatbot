import { z } from "zod";

export const incomingLetterSchema = z.object({
  number: z.string().trim().min(3).max(255),
  date: z.string().date(),
  receivedDate: z.string().date(),
  sender: z.string().trim().min(2).max(255),
  subject: z.string().trim().min(3).max(2000),
  category: z.string().trim().min(2).max(128),
  priority: z.enum(["Biasa", "Penting", "Segera"]),
});

export const outgoingLetterSchema = z.object({
  number: z.string().trim().min(3).max(255),
  date: z.string().date(),
  destination: z.string().trim().min(2).max(255),
  subject: z.string().trim().min(3).max(2000),
  category: z.string().trim().min(2).max(128),
});

export const dispositionSchema = z.object({
  letterId: z.string().uuid(),
  destination: z.string().trim().min(2).max(255),
  instruction: z.string().trim().min(3).max(3000),
  date: z.string().date(),
});

export const userSchema = z.object({
  name: z.string().trim().min(2).max(255),
  email: z.string().email(),
  whatsapp: z.string().trim().min(8).max(32).optional().or(z.literal("")),
  role: z.enum(["PIMPINAN", "PETUGAS_ARSIP"]),
  password: z.string().min(8).max(128),
});

export function formDataToObject(formData: FormData) {
  return Object.fromEntries(
    [...formData.entries()].filter(([, value]) => typeof value === "string"),
  );
}
