import { randomUUID } from "node:crypto";
import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { hashPassword } from "better-auth/crypto";
import { db } from "@/src/db";
import { accounts, users } from "@/src/db/schema";
import { writeAudit } from "@/src/lib/audit";
import { mapUser } from "@/src/lib/formatters";
import { requireAdmin } from "@/src/lib/session";
import { userSchema } from "@/src/lib/validation";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  const rows = await db.select().from(users).orderBy(desc(users.createdAt));
  return NextResponse.json(rows.map(mapUser));
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const input = userSchema.parse(await request.json());
    const userId = randomUUID();
    const password = await hashPassword(input.password);
    const [created] = await db
      .insert(users)
      .values({
        id: userId,
        name: input.name,
        email: input.email.toLowerCase(),
        emailVerified: true,
        role: input.role,
        status: "AKTIF",
      })
      .returning();

    await db.insert(accounts).values({
      id: randomUUID(),
      accountId: userId,
      providerId: "credential",
      userId,
      password,
    });
    await writeAudit({
      userId: auth.user.id,
      activity: `Menambahkan pengguna ${created.email}`,
      module: "Pengguna",
      entityType: "users",
      entityId: created.id,
      request,
    });
    return NextResponse.json(mapUser(created), { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Gagal menambahkan pengguna.",
      },
      { status: 400 },
    );
  }
}
