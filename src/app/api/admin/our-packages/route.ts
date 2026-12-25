import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  try {
    const body = await request.json();
    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim() || null;
    const image_url = String(body.image_url ?? "").trim();

    if (!title || !image_url) {
      return NextResponse.json({ error: "العنوان ورابط الصورة مطلوبان" }, { status: 400 });
    }

    const [post] = await sql`
      INSERT INTO our_packages_posts (title, description, image_url)
      VALUES (${title}, ${description}, ${image_url})
      RETURNING *
    `;
    return NextResponse.json({ ok: true, post });
  } catch {
    return NextResponse.json({ error: "تعذّر النشر" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  const type = searchParams.get("type") || "post";
  if (!id) return NextResponse.json({ error: "معرّف غير صالح" }, { status: 400 });

  if (type === "comment") {
    await sql`DELETE FROM our_packages_comments WHERE id = ${id}`;
  } else {
    await sql`DELETE FROM our_packages_posts WHERE id = ${id}`;
  }
  return NextResponse.json({ ok: true });
}
