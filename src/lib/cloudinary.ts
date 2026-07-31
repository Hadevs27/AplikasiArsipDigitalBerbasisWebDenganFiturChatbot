import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export type UploadedDocument = {
  url: string;
  publicId: string;
  name: string;
  mime: string;
  size: number;
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "image/jpeg",
  "image/png",
]);

export async function uploadDocument(
  file: File | null,
): Promise<UploadedDocument | null> {
  if (!file || file.size === 0) return null;
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran lampiran maksimum 10 MB.");
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error(
      "Format lampiran harus PDF, DOC, DOCX, XLS, XLSX, JPG, atau PNG.",
    );
  }

  const extension = file.name.includes(".")
    ? `.${file.name.split(".").pop()?.toLowerCase()}`
    : "";
  const publicId = `${randomUUID()}${extension}`;
  
  const uploadDir = path.join(process.cwd(), "public", "uploads", "dokumen");
  // Ensure directory exists
  await fs.mkdir(uploadDir, { recursive: true });
  
  const filePath = path.join(uploadDir, publicId);
  const buffer = Buffer.from(await file.arrayBuffer());
  
  await fs.writeFile(filePath, buffer);

  return {
    url: `/api/uploads/dokumen/${publicId}`,
    publicId,
    name: file.name,
    mime: file.type,
    size: file.size,
  };
}

export async function deleteDocument(publicId?: string | null) {
  if (!publicId) return;
  
  try {
    const filePath = path.join(process.cwd(), "public", "uploads", "dokumen", publicId);
    await fs.unlink(filePath);
  } catch (error) {
    // Ignore errors if file doesn't exist
    console.error("Error deleting local file:", error);
  }
}
