import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, BarChart3, Monitor, Smartphone, Globe, Bot } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { sql } from "@/lib/db";

export const instant = false;

const PAGE_NAMES: Record<string, string> = {
  "/": "الصفحة الرئيسية",
  "/packages": "البكجات",
  "/our-packages": "معرض بكجاتنا",
  "/matches": "مباريات اليوم",
  "/matches/tomorrow": "مباريات الغد",
  "/bots": "البوتات",
  "/about": "من نحن",
};

function getPageLabel(path: string): string {
  return PAGE_NAMES[path] || path;
}

export default async function AdminStatsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin");

  const [totalRow] = await sql`SELECT COUNT(*)::int AS count FROM site_visits`;
  const [mobileRow] = await sql`
    SELECT COUNT(*)::int AS count FROM site_visits WHERE device_type = 'mobile'
  `;
  const [desktopRow] = await sql`
    SELECT COUNT(*)::int AS count FROM site_visits WHERE device_type = 'desktop'
  `;
  const topPages = (await sql`
    SELECT path, COUNT(*)::int AS views
    FROM site_visits
    GROUP BY path
    ORDER BY views DESC
    LIMIT 10
  `) as { path: string; views: number }[];

  let topBots: { bot_name: string; clicks: number }[] = [];
  try {
    topBots = (await sql`
      SELECT bot_name, COUNT(*)::int AS clicks
      FROM bot_clicks
      GROUP BY bot_id, bot_name
      ORDER BY clicks DESC
      LIMIT 10
    `) as { bot_name: string; clicks: number }[];
  } catch {
    topBots = [];
  }

  const total = Number(totalRow?.count ?? 0);
  const mobile = Number(mobileRow?.count ?? 0);
  const desktop = Number(desktopRow?.count ?? 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/admin"
          className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#FF3B52] hover:underline"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          <span>العودة للوحة التحكم</span>
        </Link>
        <h1 className="text-2xl font-black text-white sm:text-3xl">إحصائيات الموقع</h1>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="card-surface rounded-2xl p-6">
          <BarChart3 className="mb-3 h-6 w-6 text-[#FF3B52]" />
          <p className="text-sm text-[#B3B3BC]">إجمالي الزيارات</p>
          <p className="mt-1 text-3xl font-black text-white">{total}</p>
        </div>
        <div className="card-surface rounded-2xl p-6">
          <Smartphone className="mb-3 h-6 w-6 text-[#FF3B52]" />
          <p className="text-sm text-[#B3B3BC]">زيارات الجوال</p>
          <p className="mt-1 text-3xl font-black text-white">{mobile}</p>
        </div>
        <div className="card-surface rounded-2xl p-6">
          <Monitor className="mb-3 h-6 w-6 text-[#FF3B52]" />
          <p className="text-sm text-[#B3B3BC]">زيارات الكمبيوتر</p>
          <p className="mt-1 text-3xl font-black text-white">{desktop}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface rounded-2xl p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-white">
            <Globe className="h-5 w-5 text-[#FF3B52]" />
            <span>أكثر الصفحات زيارة</span>
          </h2>

          {topPages.length === 0 ? (
            <p className="text-sm text-[#B3B3BC]">لسا ما تسجلت زيارات.</p>
          ) : (
            <div className="space-y-2.5">
              {topPages.map((p) => (
                <div
                  key={p.path}
                  className="flex items-center justify-between rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-3 text-sm"
                >
                  <span className="font-bold text-white">{getPageLabel(p.path)}</span>
                  <span className="font-black text-[#FF3B52]">{p.views}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-surface rounded-2xl p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-white">
            <Bot className="h-5 w-5 text-[#FF3B52]" />
            <span>أكثر البوتات نقراً</span>
          </h2>

          {topBots.length === 0 ? (
            <p className="text-sm text-[#B3B3BC]">لسا ما تسجلت نقرات على البوتات.</p>
          ) : (
            <div className="space-y-2.5">
              {topBots.map((b) => (
                <div
                  key={b.bot_name}
                  className="flex items-center justify-between rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-3 text-sm"
                >
                  <span className="font-bold text-white">{b.bot_name}</span>
                  <span className="font-black text-[#FF3B52]">{b.clicks}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
