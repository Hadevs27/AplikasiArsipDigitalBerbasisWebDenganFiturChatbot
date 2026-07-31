import crypto from "crypto";
import { env } from "./env";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;
const SALT_LENGTH = 64;
const KEY_LENGTH = 32;

function getKey(salt: Buffer): Buffer {
  return crypto.pbkdf2Sync(env.ENCRYPTION_SECRET, salt, 100000, KEY_LENGTH, "sha512");
}

export function encrypt(text: string): string {
  if (!text) return text;
  
  const iv = crypto.randomBytes(IV_LENGTH);
  const salt = crypto.randomBytes(SALT_LENGTH);
  const key = getKey(salt);
  
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  
  // Format: iv:salt:tag:encrypted
  return `${iv.toString("hex")}:${salt.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decrypt(hash: string): string {
  if (!hash) return hash;
  if (!hash.includes(":")) return hash; // Handle legacy plain text temporarily
  
  try {
    const parts = hash.split(":");
    if (parts.length !== 4) throw new Error("Invalid hash format");
    
    const iv = Buffer.from(parts[0], "hex");
    const salt = Buffer.from(parts[1], "hex");
    const tag = Buffer.from(parts[2], "hex");
    const encrypted = Buffer.from(parts[3], "hex");
    
    const key = getKey(salt);
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(tag);
    
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    return decrypted.toString("utf8");
  } catch (error) {
    console.error("Failed to decrypt data:", error);
    return "";
  }
}
