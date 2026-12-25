import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET() {
  try {
    const rows = await sql`
      SELECT id, title, body, link, created_at
      FROM notifications
      WHERE is_active = TRUE
      ORDER BY created_at DESC
      LIMIT 10
    `;
    return NextResponse.json({ notifications: rows });
  } catch {
    return NextResponse.json({ notifications: [] });
  }
}
