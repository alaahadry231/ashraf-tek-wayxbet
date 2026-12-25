import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import AdminOurPackagesClient from "@/components/AdminOurPackagesClient";

export const instant = false;

export default async function AdminOurPackagesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin");

  const rawPosts = await sql`
    SELECT id, title, description, image_url
    FROM our_packages_posts
    ORDER BY created_at DESC
  `;
  const comments = await sql`
    SELECT id, post_id, author_name, content
    FROM our_packages_comments
    ORDER BY created_at DESC
  `;

  const map = new Map<number, any[]>();
  for (const c of comments as any[]) {
    const arr = map.get(Number(c.post_id)) || [];
    arr.push(c);
    map.set(Number(c.post_id), arr);
  }

  const posts = (rawPosts as any[]).map((p) => ({
    ...p,
    comments: map.get(Number(p.id)) || [],
  }));

  return <AdminOurPackagesClient initialPosts={posts} />;
}
