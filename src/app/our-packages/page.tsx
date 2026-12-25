import { Images } from "lucide-react";
import { sql } from "@/lib/db";
import OurPackagesClient from "@/components/OurPackagesClient";

export const instant = false;

export default async function OurPackagesPage() {
  let posts: any[] = [];

  try {
    const rawPosts = await sql`
      SELECT id, title, description, image_url, created_at
      FROM our_packages_posts
      ORDER BY created_at DESC
    `;

    const likes = await sql`
      SELECT post_id, COUNT(*)::int AS count
      FROM our_packages_likes
      GROUP BY post_id
    `;
    const likesMap = new Map<number, number>();
    for (const l of likes as any[]) likesMap.set(Number(l.post_id), Number(l.count));

    const comments = await sql`
      SELECT id, post_id, author_name, content, created_at
      FROM our_packages_comments
      WHERE is_approved = TRUE
      ORDER BY created_at ASC
    `;
    const commentsMap = new Map<number, any[]>();
    for (const c of comments as any[]) {
      const list = commentsMap.get(Number(c.post_id)) || [];
      list.push(c);
      commentsMap.set(Number(c.post_id), list);
    }

    posts = (rawPosts as any[]).map((p) => ({
      ...p,
      likes_count: likesMap.get(Number(p.id)) || 0,
      comments: commentsMap.get(Number(p.id)) || [],
    }));
  } catch {
    posts = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="text-3xl font-black text-white sm:text-4xl">معرض بكجاتنا</h1>
        <p className="mt-2 text-sm text-[#B3B3BC]">
          شاهد نتائج بكجاتنا وشاركنا إعجابك وتعليقك.
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="card-surface rounded-2xl p-12 text-center">
          <Images className="mx-auto mb-3 h-12 w-12 text-[#FF3B52]/80" />
          <h2 className="text-lg font-extrabold text-white">المعرض فاضي حالياً</h2>
          <p className="mt-1.5 text-sm text-[#B3B3BC]">
            قريباً رح تنضاف نتائج وصور بكجاتنا من لوحة الإدارة.
          </p>
        </div>
      ) : (
        <OurPackagesClient initialPosts={posts} />
      )}
    </div>
  );
}
