import { randomBytes } from "node:crypto";

export function createApprovalCode(prefix: "SM" | "SK") {
  return `${prefix}-${randomBytes(4).toString("hex").toUpperCase()}`;
}
