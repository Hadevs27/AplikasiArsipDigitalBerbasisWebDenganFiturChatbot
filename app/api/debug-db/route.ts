import { db } from "@/src/db";
import { suratMasuk } from "@/src/db/schema";
import { NextResponse } from "next/server";

export async function GET() {
  const data = await db.select().from(suratMasuk).orderBy(suratMasuk.createdAt);
  return NextResponse.json(data);
}
