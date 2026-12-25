import Link from "next/link";
import {
  Package,
  Bot,
  Bell,
  Images,
  BarChart3,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import AdminLoginForm from "@/components/AdminLoginForm";

export const instant = false;

async function getStats() {
  try {
    const [pkgs] = await sql`SELECT COUNT(*)::int AS count FROM packages`;
    const [bots] = await sql`SELECT COUNT(*)::int AS count FROM bots`;
    const [notifs] = await sql`SELECT COUNT(*)::int AS count FROM notifications`;
    const [posts] = await sql`SELECT COUNT(*)::int AS count FROM our_packages_posts`;
    const [visits] = await sql`SELECT COUNT(*)::int AS count FROM site_visits`;
    return {
      packages: Number(pkgs?.count ?? 0),
      bots: Number(bots?.count ?? 0),
      notifications: Number(notifs?.count ?? 0),
      ourPackages: Number(posts?.count ?? 0),
      visits: Number(visits?.count ?? 0),
      ok: true,
    };
  } catch {
    return {
      packages: 0,
      bots: 0,
      notifications: 0,
      ourPackages: 0,
      visits: 0,
      ok: false,
    };
  }
}

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    return <AdminLoginForm />;
  }

  const stats = await getStats();

  const cards = [
    {
      href: "/admin/packages",
      title: "إدارة البكجات",
      desc: "إضافة وتعديل وحذف البكجات وإرسالها للقناة.",
      count: stats.packages,
      icon: Package,
    },
    {
      href: "/admin/bots",
      title: "إدارة البوتات",
      desc: "إضافة وتعديل بوتات تيليغرام المعروضة بالموقع.",
      count: stats.bots,
      icon: Bot,
    },
    {
      href: "/admin/notifications",
      title: "إدارة الإشعارات",
      desc: "نشر تنبيهات وإعلانات سريعة للزوار.",
      count: stats.notifications,
      icon: Bell,
    },
    {
      href: "/admin/our-packages",
      title: "إدارة بكجاتنا",
      desc: "نشر صور النتائج الرابحة والإشراف على التعليقات.",
      count: stats.ourPackages,
      icon: Images,
    },
    {
      href: "/admin/stats",
      title: "إحصائيات الموقع",
      desc: "مشاهدة الزيارات والأجهزة وأكثر الصفحات نشاطاً.",
      count: stats.visits,
      icon: BarChart3,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-[#262730] bg-[#111216] p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF1E38]/15 text-[#FF3B52]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">لوحة التحكم</h1>
            <p className="text-sm text-[#B3B3BC]">
              أهلاً بك، <span className="font-bold text-white">{session.username}</span>
            </p>
          </div>
        </div>
        {!stats.ok && (
          <div className="rounded-xl border border-[#FF1E38]/40 bg-[#FF1E38]/10 px-4 py-2 text-xs font-bold text-[#FF3B52]">
            ملاحظة: تعذّر قراءة العدادات — تأكد من <code dir="ltr">DATABASE_URL</code> في <code dir="ltr">.env.local</code>
          </div>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="card-surface group flex flex-col rounded-2xl p-6 transition hover:-translate-y-1"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF1E38]/12 text-[#FF3B52] transition group-hover:bg-[#FF1E38] group-hover:text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <span className="rounded-lg border border-[#262730] bg-[#0A0A0D] px-3 py-1 text-lg font-black text-white">
                  {card.count}
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-white">{card.title}</h2>
              <p className="mt-1.5 flex-1 text-sm text-[#B3B3BC]">{card.desc}</p>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-[#FF3B52]">
                <span>فتح القسم</span>
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
