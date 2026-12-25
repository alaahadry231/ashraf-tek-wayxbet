import Link from "next/link";
import {
  Send,
  Trophy,
  Package,
  Bot,
  Images,
  Users,
  UserCircle2,
  Image as ImageIcon,
  ArrowLeft,
  Flame,
} from "lucide-react";
import { BRAND } from "@/lib/brand";

const SECTIONS = [
  {
    href: "/matches",
    title: "المباريات",
    desc: "تابع مباريات اليوم والغد أول بأول مع التفاصيل والتوقيتات.",
    icon: Trophy,
  },
  {
    href: "/packages",
    title: "البكجات",
    desc: "أقوى البكجات المختارة بعناية والمحدّثة يومياً مباشرة من المنصة.",
    icon: Package,
  },
  {
    href: "/our-packages",
    title: "معرض بكجاتنا",
    desc: "شوف نتائج بكجاتنا الرابحة وشاركنا إعجابك وتعليقك.",
    icon: Images,
  },
  {
    href: "/bots",
    title: "البوتات",
    desc: "أدوات وبوتات تيليغرام سريعة لتسهيل التحليل والخدمات.",
    icon: Bot,
  },
];

const TELEGRAM_LINKS = [
  {
    href: BRAND.telegram.channelUrl,
    title: "القناة الرسمية",
    subtitle: "@Ashraf_Tek_WayXbet",
    icon: Send,
  },
  {
    href: BRAND.telegram.groupUrl,
    title: "كروب المناقشة",
    subtitle: "@Ashraf_Tek_WayXbet1",
    icon: Users,
  },
  {
    href: BRAND.telegram.mainBotUrl,
    title: "البوت الأساسي للبكجات",
    subtitle: BRAND.telegram.mainBotHandle,
    icon: Bot,
  },
  {
    href: BRAND.telegram.picBotUrl,
    title: "بوت تحويل الصور لرابط",
    subtitle: BRAND.telegram.picBotHandle,
    icon: ImageIcon,
  },
  {
    href: BRAND.telegram.personalUrl,
    title: "التواصل الشخصي",
    subtitle: BRAND.telegram.personalHandle,
    icon: UserCircle2,
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* القسم الرئيسي (Hero) */}
      <section className="relative overflow-hidden rounded-3xl border border-[#262730] bg-[#111216]/90 px-6 py-14 text-center sm:px-12 sm:py-20">
        {/* إضاءة خلفية حمراء نيونية */}
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 -translate-y-1/3 rounded-full blur-3xl"
          style={{ background: "rgba(255, 30, 56, 0.25)" }}
        />

        <div className="relative mx-auto flex max-w-3xl flex-col items-center">
          {/* الشعار الدائري مع توهج نيون */}
          <div className="relative mb-7">
            <div className="absolute -inset-2 rounded-full bg-[#FF1E38]/25 blur-xl" />
            <div className="relative h-32 w-32 overflow-hidden rounded-full border-[3px] border-[#FF1E38] shadow-[0_0_32px_rgba(255,30,56,0.55)] sm:h-40 sm:w-40">
              <img
                src={BRAND.logoPath}
                alt={BRAND.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* شارة صغيرة */}
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#FF1E38]/40 bg-[#FF1E38]/10 px-4 py-1.5 text-xs font-bold text-[#FF3B52]">
            <Flame className="h-3.5 w-3.5" />
            <span>المنصة الرسمية لمتابعة المباريات والبكجات</span>
          </div>

          {/* العنوان الرئيسي */}
          <h1 className="text-4xl font-black tracking-tight text-white sm:text-6xl">
            {BRAND.shortName}
          </h1>
          <p className="mt-2 text-2xl font-extrabold text-[#B3B3BC] sm:text-3xl" dir="ltr">
            {BRAND.accentWord}
            <span className="text-[#FF1E38] neon-text font-black">
              {BRAND.accentLetter}
            </span>
            {BRAND.accentSuffix}
          </p>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#B3B3BC] sm:text-base">
            تابع أقوى البكجات اليومية، جداول المباريات، ومعرض النتائج الموثقة مع أدوات وبوتات تيليغرام مخصصة لسرعة الوصول.
          </p>

          {/* الأزرار الرئيسية */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href={BRAND.telegram.channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-xl bg-[#FF1E38] px-6 py-3 text-sm font-extrabold text-white shadow-[0_0_24px_rgba(255,30,56,0.45)] transition hover:scale-[1.02] hover:bg-[#FF3B52]"
            >
              <Send className="h-4 w-4" />
              <span>انضم للقناة الآن</span>
            </a>
            <Link
              href="/packages"
              className="flex items-center gap-2 rounded-xl border border-[#262730] bg-[#16171E] px-6 py-3 text-sm font-bold text-white transition hover:border-[#FF1E38]/60 hover:bg-[#1E2029]"
            >
              <Package className="h-4 w-4 text-[#FF3B52]" />
              <span>تصفح البكجات</span>
            </Link>
            <Link
              href="/matches"
              className="flex items-center gap-2 rounded-xl border border-[#262730] bg-[#16171E] px-6 py-3 text-sm font-bold text-white transition hover:border-[#FF1E38]/60 hover:bg-[#1E2029]"
            >
              <Trophy className="h-4 w-4 text-[#FF3B52]" />
              <span>مباريات اليوم</span>
            </Link>
          </div>
        </div>
      </section>

      {/* أقسام الموقع */}
      <section className="mt-14">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-white sm:text-2xl">
            أقسام المنصة
          </h2>
          <span className="h-0.5 flex-1 mr-4 bg-gradient-to-l from-[#FF1E38]/60 to-transparent" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SECTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="card-surface group flex flex-col rounded-2xl p-6 transition-all duration-200 hover:-translate-y-1"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#FF1E38]/30 bg-[#FF1E38]/10 text-[#FF3B52] transition group-hover:bg-[#FF1E38] group-hover:text-white group-hover:shadow-[0_0_20px_rgba(255,30,56,0.45)]">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-extrabold text-white">{item.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#B3B3BC]">
                  {item.desc}
                </p>
                <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-[#FF3B52]">
                  <span>تصفح القسم</span>
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* روابط تيليغرام والبوتات */}
      <section className="mt-14">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-white sm:text-2xl">
            قنواتنا وبوتاتنا على تيليغرام
          </h2>
          <span className="h-0.5 flex-1 mr-4 bg-gradient-to-l from-[#FF1E38]/60 to-transparent" />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {TELEGRAM_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.title}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="card-surface group flex items-center gap-3 rounded-2xl p-4 transition-all hover:-translate-y-0.5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF1E38]/12 text-[#FF3B52] transition group-hover:bg-[#FF1E38] group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">{item.title}</p>
                  <p className="truncate text-xs text-[#B3B3BC]" dir="ltr">
                    {item.subtitle}
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
