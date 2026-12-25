import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import AdminNotificationsClient from "@/components/AdminNotificationsClient";

export const instant = false;

export default async function AdminNotificationsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin");

  const rows = await sql`
    SELECT id, title, body, link, created_at
    FROM notifications
    ORDER BY created_at DESC
  `;
  return <AdminNotificationsClient initialNotifications={rows as any} />;
}
