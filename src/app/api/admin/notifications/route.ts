import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const rows = await sql`
    SELECT n.id, n.title, n.body, n.link, n.bot_id, n.is_active, n.created_at,
           b.name AS bot_name, b.link AS bot_link
    FROM notifications n
    LEFT JOIN bots b ON b.id = n.bot_id
    ORDER BY n.created_at DESC
  `;
  return NextResponse.json({ notifications: rows });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  try {
    const data = await request.json();
    const title = String(data.title ?? "").trim();
    const body = String(data.body ?? "").trim();
    const link = String(data.link ?? "").trim() || null;
    const rawBotId = Number(data.bot_id);
    const bot_id = Number.isInteger(rawBotId) && rawBotId > 0 ? rawBotId : null;

    if (!title || !body) {
      return NextResponse.json({ error: "العنوان ونص الإشعار مطلوبان" }, { status: 400 });
    }

    const [created] = await sql`
      INSERT INTO notifications (title, body, link, bot_id)
      VALUES (${title}, ${body}, ${link}, ${bot_id})
      RETURNING id
    `;

    const [full] = await sql`
      SELECT n.id, n.title, n.body, n.link, n.bot_id, n.is_active, n.created_at,
             b.name AS bot_name, b.link AS bot_link
      FROM notifications n
      LEFT JOIN bots b ON b.id = n.bot_id
      WHERE n.id = ${created.id}
    `;

    return NextResponse.json({ ok: true, notification: full });
  } catch {
    return NextResponse.json({ error: "تعذّر حفظ الإشعار" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "معرّف غير صالح" }, { status: 400 });

  await sql`DELETE FROM notifications WHERE id = ${id}`;
  return NextResponse.json({ ok: true });
}
