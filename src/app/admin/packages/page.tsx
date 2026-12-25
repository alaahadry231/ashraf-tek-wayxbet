import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import AdminPackagesClient from "@/components/AdminPackagesClient";

export const instant = false;

export default async function AdminPackagesPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin");
  }

  const rows = await sql`
    SELECT id, title, description, odds, price, image_url, image_urls, status, is_active, created_at
    FROM packages
    ORDER BY created_at DESC
  `;

  return <AdminPackagesClient initialPackages={rows as any} />;
}
