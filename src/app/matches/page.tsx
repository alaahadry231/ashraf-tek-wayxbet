import Link from "next/link";
import { Trophy, Send, Calendar } from "lucide-react";
import { BRAND } from "@/lib/brand";

export default function MatchesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-black text-white sm:text-4xl">المباريات</h1>
          <p className="mt-2 text-sm text-[#B3B3BC]">
            جدول مباريات اليوم والتحديثات اليومية من {BRAND.name}.
          </p>
        </div>
        <a
          href={BRAND.telegram.channelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-[#FF1E38] px-5 py-2.5 text-sm font-bold text-white shadow-[0_0_16px_rgba(255,30,56,0.3)] transition hover:bg-[#FF3B52]"
        >
          <Send className="h-4 w-4" />
          <span>تابع القناة للتوقيتات</span>
        </a>
      </div>

      <div className="card-surface rounded-3xl p-10 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FF1E38]/12 text-[#FF3B52]">
          <Trophy className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-extrabold text-white">صفحة المباريات جاهزة</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#B3B3BC]">
          نربطلك فيها جدول المباريات الحي لاحقاً أول ما تختار مصدر البيانات (API) — وحالياً بتقدر تتابع أحدث البكجات ونتائجنا من الموقع أو القناة.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF1E38] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#FF3B52]"
          >
            <Calendar className="h-4 w-4" />
            <span>تصفح البكجات</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
