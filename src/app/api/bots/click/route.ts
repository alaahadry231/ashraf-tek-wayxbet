import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const botId = Number(body.botId);
    const botName = String(body.botName ?? "").trim().slice(0, 120);
    if (!botId || !botName) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    await sql`
      INSERT INTO bot_clicks (bot_id, bot_name)
      VALUES (${botId}, ${botName})
    `;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
