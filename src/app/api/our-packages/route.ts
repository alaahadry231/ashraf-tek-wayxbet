import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // تفعيل / إلغاء لايك
    if (body.action === "like") {
      const postId = Number(body.postId);
      const visitorId = String(body.visitorId ?? "").trim();
      if (!postId || !visitorId) {
        return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });
      }

      const existing = await sql`
        SELECT id FROM our_packages_likes
        WHERE post_id = ${postId} AND visitor_id = ${visitorId}
      `;

      let liked = false;
      if (existing.length > 0) {
        await sql`DELETE FROM our_packages_likes WHERE id = ${existing[0].id}`;
        liked = false;
      } else {
        await sql`
          INSERT INTO our_packages_likes (post_id, visitor_id)
          VALUES (${postId}, ${visitorId})
          ON CONFLICT (post_id, visitor_id) DO NOTHING
        `;
        liked = true;
      }

      const [cnt] = await sql`
        SELECT COUNT(*)::int AS count FROM our_packages_likes WHERE post_id = ${postId}
      `;
      return NextResponse.json({ ok: true, liked, count: Number(cnt?.count ?? 0) });
    }

    // إضافة تعليق
    if (body.action === "comment") {
      const postId = Number(body.postId);
      const authorName = String(body.authorName ?? "").trim();
      const content = String(body.content ?? "").trim();

      if (!postId || !authorName || !content) {
        return NextResponse.json({ error: "الاسم والتعليق مطلوبان" }, { status: 400 });
      }

      const [comment] = await sql`
        INSERT INTO our_packages_comments (post_id, author_name, content)
        VALUES (${postId}, ${authorName.slice(0, 60)}, ${content.slice(0, 500)})
        RETURNING id, post_id, author_name, content, created_at
      `;
      return NextResponse.json({ ok: true, comment });
    }

    return NextResponse.json({ error: "إجراء غير معروف" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "حدث خطأ في السيرفر" }, { status: 500 });
  }
}
