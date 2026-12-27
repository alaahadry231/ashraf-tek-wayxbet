import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const rows = await sql`
    SELECT id, name, description, link, image_url, category, is_active, created_at
    FROM bots
    ORDER BY created_at DESC
  `;
  return NextResponse.json({ bots: rows });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const link = String(body.link ?? "").trim();
    const description = String(body.description ?? "").trim() || null;
    const image_url = String(body.image_url ?? "").trim() || null;
    const category = String(body.category ?? "general").trim() || "general";

    if (!name || !link) {
      return NextResponse.json({ error: "اسم البوت والرابط مطلوبان" }, { status: 400 });
    }

    const [created] = await sql`
      INSERT INTO bots (name, description, link, image_url, category)
      VALUES (${name}, ${description}, ${link}, ${image_url}, ${category})
      RETURNING *
    `;
    return NextResponse.json({ ok: true, bot: created });
  } catch {
    return NextResponse.json({ error: "تعذّر حفظ البوت" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  try {
    const body = await request.json();
    const id = Number(body.id);
    const name = String(body.name ?? "").trim();
    const link = String(body.link ?? "").trim();
    const description = String(body.description ?? "").trim() || null;
    const image_url = String(body.image_url ?? "").trim() || null;

    if (!id || !name || !link) {
      return NextResponse.json({ error: "معرّف البوت والاسم والرابط مطلوبة" }, { status: 400 });
    }

    const [updated] = await sql`
      UPDATE bots
      SET name = ${name},
          link = ${link},
          description = ${description},
          image_url = ${image_url}
      WHERE id = ${id}
      RETURNING *
    `;
    if (!updated) {
      return NextResponse.json({ error: "البوت غير موجود" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, bot: updated });
  } catch {
    return NextResponse.json({ error: "تعذّر تعديل البوت" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "معرّف غير صالح" }, { status: 400 });

  await sql`DELETE FROM bots WHERE id = ${id}`;
  return NextResponse.json({ ok: true });
}
