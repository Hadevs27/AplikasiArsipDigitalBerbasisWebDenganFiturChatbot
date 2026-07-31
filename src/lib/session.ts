import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth, toSessionUser, type SessionUser } from "@/src/lib/auth";

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session ? toSessionUser(session) : null;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      response: NextResponse.json(
        { message: "Sesi tidak valid atau telah berakhir." },
        { status: 401 },
      ),
    };
  }

  return { user, response: null };
}

export async function requireAdmin() {
  const result = await requireUser();
  if (result.response) return result;
  if (result.user.role !== "admin") {
    return {
      user: null,
      response: NextResponse.json(
        { message: "Akses hanya tersedia untuk pimpinan." },
        { status: 403 },
      ),
    };
  }
  return result;
}
