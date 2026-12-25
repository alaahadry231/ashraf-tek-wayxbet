import { Package, Send, Sparkles } from "lucide-react";
import { sql } from "@/lib/db";
import { BRAND } from "@/lib/brand";
import PackagesListClient from "@/components/PackagesListClient";

export const instant = false;

export default async function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string }>;
}) {
  const sp = await searchParams;
  const initialShowId = sp.show ? Number(sp.show) : null;

  let packages: any[] = [];
  let dbError = false;

  try {
    packages = await sql`
      SELECT id, title, description, odds, price, image_url, image_urls
      FROM packages
      WHERE is_active = TRUE
      ORDER BY created_at DESC
    `;
  } catch {
    dbError = true;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#FF1E38]/40 bg-[#FF1E38]/10 px-3 py-1 text-xs font-bold text-[#FF3B52]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>بكجات مختارة</span>
          </div>
          <h1 className="text-3xl font-black text-white sm:text-4xl">البكجات</h1>
          <p className="mt-2 text-sm text-[#B3B3BC]">
            تصفح أحدث البكجات من {BRAND.name} — اضغط على الكود للنسخ الفوري.
          </p>
        </div>
        <a
          href={BRAND.telegram.channelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-xl bg-[#FF1E38] px-5 py-2.5 text-sm font-bold text-white shadow-[0_0_18px_rgba(255,30,56,0.35)] transition hover:bg-[#FF3B52]"
        >
          <Send className="h-4 w-4" />
          <span>تابع القناة</span>
        </a>
      </div>

      {dbError ? (
        <div className="card-surface rounded-2xl p-10 text-center">
          <Package className="mx-auto mb-3 h-10 w-10 text-[#FF3B52]" />
          <p className="font-bold text-white">تعذّر الاتصال بقاعدة البيانات حالياً</p>
        </div>
      ) : packages.length === 0 ? (
        <div className="card-surface rounded-2xl p-12 text-center">
          <Package className="mx-auto mb-3 h-12 w-12 text-[#FF3B52]/80" />
          <h2 className="text-lg font-extrabold text-white">ما في بكجات منشورة حالياً</h2>
          <p className="mt-1.5 text-sm text-[#B3B3BC]">
            قريباً رح تنضاف أحدث البكجات من لوحة الإدارة أو عبر البوت.
          </p>
        </div>
      ) : (
        <PackagesListClient packages={packages} initialShowId={initialShowId} />
      )}
    </div>
  );
}
