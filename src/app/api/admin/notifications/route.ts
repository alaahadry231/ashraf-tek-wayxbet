import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const rows = await sql`
    SELECT id, title, body, link, is_active, created_at
    FROM notifications
    ORDER BY created_at DESC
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

    if (!title || !body) {
      return NextResponse.json({ error: "العنوان ونص الإشعار مطلوبان" }, { status: 400 });
    }

    const [created] = await sql`
      INSERT INTO notifications (title, body, link)
      VALUES (${title}, ${body}, ${link})
      RETURNING *
    `;
    return NextResponse.json({ ok: true, notification: created });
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
