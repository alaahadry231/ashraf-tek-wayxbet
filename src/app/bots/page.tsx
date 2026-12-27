import { Bot } from "lucide-react";
import { sql } from "@/lib/db";
import { BRAND } from "@/lib/brand";
import BotClickLink from "@/components/BotClickLink";

export const instant = false;

type BotRow = {
  id: number;
  name: string;
  description: string | null;
  link: string;
  image_url: string | null;
  category: string;
};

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
    <div className="mx-auto max-w-7xl px-3 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white sm:text-4xl">البوتات</h1>
        <p className="mt-2 text-sm text-[#B3B3BC]">
          بوتات وأدوات تيليغرام المتاحة لزوار منصة {BRAND.name}.
        </p>
      </div>

      {bots.length === 0 ? (
        <div className="card-surface rounded-2xl p-12 text-center">
          <Bot className="mx-auto mb-3 h-12 w-12 text-[#FF3B52]/80" />
          <h2 className="text-lg font-extrabold text-white">ما في بوتات منشورة حالياً</h2>
          <p className="mt-1.5 text-sm text-[#B3B3BC]">
            قريباً رح تنضاف البوتات والأدوات المخصصة إلكم هون.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {bots.map((bot) => (
            <div
              key={bot.id}
              className="card-surface flex min-w-0 flex-col justify-between gap-2.5 overflow-hidden rounded-2xl p-3 sm:p-4"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                {bot.image_url ? (
                  <img
                    src={bot.image_url}
                    alt={bot.name}
                    className="h-11 w-11 shrink-0 rounded-xl border border-[#262730] object-cover sm:h-12 sm:w-12"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF1E38]/12 text-[#FF3B52] sm:h-12 sm:w-12">
                    <Bot className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                )}
                <h3 className="min-w-0 flex-1 truncate text-sm font-extrabold text-white sm:text-base">
                  {bot.name}
                </h3>
              </div>

              <div className="[&_a]:mt-0 [&_a]:w-full [&_a]:py-2 [&_a]:text-xs [&_a]:rounded-xl">
                <BotClickLink botId={bot.id} botName={bot.name} href={bot.link} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
