import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET() {
  try {
    const rows = await sql`
      SELECT n.id, n.title, n.body, n.link, n.bot_id, n.created_at,
             b.name AS bot_name, b.link AS bot_link
      FROM notifications n
      LEFT JOIN bots b ON b.id = n.bot_id
      WHERE n.is_active = TRUE
      ORDER BY n.created_at DESC
      LIMIT 10
    `;
    return NextResponse.json({ notifications: rows });
  } catch {
    return NextResponse.json({ notifications: [] });
  }
}
