import { Bot, ExternalLink, Image as ImageIcon, Send } from "lucide-react";
import { sql } from "@/lib/db";
import { BRAND } from "@/lib/brand";

export const instant = false;

type BotRow = {
  id: number;
  name: string;
  description: string | null;
  link: string;
  image_url: string | null;
  category: string;
};

const OFFICIAL_BOTS = [
  {
    name: "البوت الأساسي للبكجات",
    handle: BRAND.telegram.mainBotHandle,
    description: "البوت الرسمي لإرسال ونشر البكجات مباشرة على قناة Ashraf Tek WayXbet.",
    link: BRAND.telegram.mainBotUrl,
    icon: Send,
  },
  {
    name: "بوت تحويل الصور لرابط",
    handle: BRAND.telegram.picBotHandle,
    description: "ارسل أي صورة للبوت وبيرجعلك رابط مباشر وسريع جاهز للاستخدام في الموقع.",
    link: BRAND.telegram.picBotUrl,
    icon: ImageIcon,
  },
];

export default async function BotsPage() {
  let bots: BotRow[] = [];

  try {
    bots = (await sql`
      SELECT id, name, description, link, image_url, category
      FROM bots
      WHERE is_active = TRUE
      ORDER BY created_at DESC
    `) as BotRow[];
  } catch {
    bots = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="text-3xl font-black text-white sm:text-4xl">البوتات</h1>
        <p className="mt-2 text-sm text-[#B3B3BC]">
          بوتات وأدوات تيليغرام الرسمية والخاصة بمنصة {BRAND.name}.
        </p>
      </div>

      {/* البوتات الرسمية الأساسية */}
      <div className="mb-10 grid gap-5 md:grid-cols-2">
        {OFFICIAL_BOTS.map((bot) => {
          const Icon = bot.icon;
          return (
            <div key={bot.handle} className="card-surface neon-border flex flex-col rounded-2xl p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF1E38]/15 text-[#FF3B52]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-white">{bot.name}</h2>
                    <p className="text-xs font-semibold text-[#FF3B52]" dir="ltr">
                      {bot.handle}
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-[#FF1E38]/40 bg-[#FF1E38]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#FF3B52]">
                  رسمي
                </span>
              </div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-[#B3B3BC]">
                {bot.description}
              </p>
              <a
                href={bot.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF1E38] px-4 py-2.5 text-sm font-bold text-white shadow-[0_0_16px_rgba(255,30,56,0.3)] transition hover:bg-[#FF3B52]"
              >
                <span>فتح البوت على تيليغرام</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          );
        })}
      </div>

      {/* البوتات الإضافية من لوحة الإدارة */}
      {bots.length > 0 && (
        <>
          <h2 className="mb-5 text-xl font-extrabold text-white">بوتات إضافية</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {bots.map((bot) => (
              <div key={bot.id} className="card-surface flex flex-col rounded-2xl p-6">
                <div className="flex items-center gap-3">
                  {bot.image_url ? (
                    <img
                      src={bot.image_url}
                      alt={bot.name}
                      className="h-12 w-12 rounded-xl border border-[#262730] object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF1E38]/12 text-[#FF3B52]">
                      <Bot className="h-6 w-6" />
                    </div>
                  )}
                  <h3 className="text-base font-extrabold text-white">{bot.name}</h3>
                </div>
                {bot.description && (
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#B3B3BC]">
                    {bot.description}
                  </p>
                )}
                <a
                  href={bot.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-2.5 text-sm font-bold text-white transition hover:border-[#FF1E38]/60 hover:bg-[#FF1E38]"
                >
                  <span>تشغيل البوت</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
