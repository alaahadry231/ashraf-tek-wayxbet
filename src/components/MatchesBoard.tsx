"use client";

import Link from "next/link";
import { useState } from "react";
import { Trophy, Clock, Sparkles } from "lucide-react";
import type { MatchItem } from "@/lib/matches";
import MatchAnalysisModal from "@/components/MatchAnalysisModal";

function formatTime(iso: string) {
  if (!iso) return "--:--";
  try {
    return new Intl.DateTimeFormat("ar-SY", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Damascus",
    }).format(new Date(iso));
  } catch {
    return "--:--";
  }
}

export default function MatchesBoard({
  matches,
  activeDay,
}: {
  matches: MatchItem[];
  activeDay: "today" | "tomorrow";
}) {
  const leagues = Array.from(new Set(matches.map((m) => m.league)));
  const [selectedLeague, setSelectedLeague] = useState<string>("all");
  const [analyzingMatch, setAnalyzingMatch] = useState<MatchItem | null>(null);

  const filtered =
    selectedLeague === "all"
      ? matches
      : matches.filter((m) => m.league === selectedLeague);

  return (
    <div className="w-full overflow-x-hidden">
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Link
          href="/matches"
          className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
            activeDay === "today"
              ? "bg-[#FF1E38] text-white shadow-[0_0_16px_rgba(255,30,56,0.35)]"
              : "border border-[#262730] bg-[#16171E] text-[#B3B3BC] hover:text-white"
          }`}
        >
          مباريات اليوم
        </Link>
        <Link
          href="/matches/tomorrow"
          className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
            activeDay === "tomorrow"
              ? "bg-[#FF1E38] text-white shadow-[0_0_16px_rgba(255,30,56,0.35)]"
              : "border border-[#262730] bg-[#16171E] text-[#B3B3BC] hover:text-white"
          }`}
        >
          مباريات الغد
        </Link>
      </div>

      {leagues.length > 1 && (
        <div className="mb-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedLeague("all")}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              selectedLeague === "all"
                ? "border border-[#FF1E38]/50 bg-[#FF1E38]/15 text-[#FF3B52]"
                : "border border-[#262730] bg-[#111216] text-[#B3B3BC] hover:text-white"
            }`}
          >
            الكل ({matches.length})
          </button>
          {leagues.map((league) => (
            <button
              key={league}
              type="button"
              onClick={() => setSelectedLeague(league)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                selectedLeague === league
                  ? "border border-[#FF1E38]/50 bg-[#FF1E38]/15 text-[#FF3B52]"
                  : "border border-[#262730] bg-[#111216] text-[#B3B3BC] hover:text-white"
              }`}
            >
              {league}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="card-surface rounded-2xl p-10 text-center sm:p-12">
          <Trophy className="mx-auto mb-3 h-10 w-10 text-[#FF3B52]/70" />
          <p className="text-base font-extrabold text-white">
            لا توجد مباريات في البطولات الكبرى {activeDay === "today" ? "اليوم" : "غداً"}
          </p>
          <p className="mt-1 text-xs text-[#B3B3BC]">
            جرّب التبديل بين مباريات اليوم والغد.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((m) => (
            <div
              key={m.id}
              className="card-surface overflow-hidden rounded-2xl p-3.5 transition hover:border-[#FF1E38]/50 sm:p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2 text-[11px]">
                <span className="min-w-0 truncate font-bold text-[#B3B3BC]">
                  {m.league}
                </span>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 font-bold ${
                    m.status === "live"
                      ? "bg-[#FF1E38] text-white animate-pulse"
                      : m.status === "finished"
                        ? "bg-[#262730] text-[#B3B3BC]"
                        : "border border-[#FF1E38]/30 bg-[#FF1E38]/10 text-[#FF3B52]"
                  }`}
                >
                  {m.statusLabel}
                </span>
              </div>

              <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-3">
                <div className="flex min-w-0 flex-col-reverse items-center justify-center gap-1.5 text-center sm:flex-row sm:justify-end sm:gap-2.5 sm:text-left">
                  <span className="line-clamp-2 w-full break-words text-xs font-extrabold leading-tight text-white sm:w-auto sm:truncate sm:text-base">
                    {m.homeName}
                  </span>
                  {m.homeLogo && (
                    <img
                      src={m.homeLogo}
                      alt={m.homeName}
                      className="h-8 w-8 shrink-0 object-contain"
                    />
                  )}
                </div>

                <div className="min-w-[74px] shrink-0 rounded-xl border border-[#262730] bg-[#0A0A0D] px-2.5 py-1.5 text-center sm:min-w-[82px] sm:px-3">
                  {m.homeScore !== null && m.awayScore !== null ? (
                    <span className="text-sm font-black text-white sm:text-base">
                      {m.homeScore} - {m.awayScore}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold text-[#FF3B52] sm:text-xs">
                      <Clock className="h-3 w-3 shrink-0" />
                      {formatTime(m.kickoff)}
                    </span>
                  )}
                </div>

                <div className="flex min-w-0 flex-col items-center justify-center gap-1.5 text-center sm:flex-row sm:justify-start sm:gap-2.5 sm:text-right">
                  {m.awayLogo && (
                    <img
                      src={m.awayLogo}
                      alt={m.awayName}
                      className="h-8 w-8 shrink-0 object-contain"
                    />
                  )}
                  <span className="line-clamp-2 w-full break-words text-xs font-extrabold leading-tight text-white sm:w-auto sm:truncate sm:text-base">
                    {m.awayName}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex justify-center border-t border-[#262730] pt-3">
                <button
                  type="button"
                  onClick={() => setAnalyzingMatch(m)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#FF1E38]/40 bg-[#FF1E38]/12 px-5 py-2 text-xs font-extrabold text-[#FF3B52] transition hover:bg-[#FF1E38] hover:text-white hover:shadow-[0_0_16px_rgba(255,30,56,0.35)]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>تحليل المباراة</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {analyzingMatch && (
        <MatchAnalysisModal
          match={analyzingMatch}
          onClose={() => setAnalyzingMatch(null)}
        />
      )}
    </div>
  );
}
