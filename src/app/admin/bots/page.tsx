import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import AdminBotsClient from "@/components/AdminBotsClient";

export const instant = false;

export default async function AdminBotsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin");

  const rows = await sql`
    SELECT id, name, description, link, image_url, category
    FROM bots
    ORDER BY created_at DESC
  `;
  return <AdminBotsClient initialBots={rows as any} />;
}
