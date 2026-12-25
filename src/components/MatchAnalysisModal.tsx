"use client";

import { useEffect, useState } from "react";
import {
  X,
  Sparkles,
  Loader2,
  Target,
  TrendingUp,
  Copy,
  Check,
  ShieldAlert,
  Brain,
} from "lucide-react";
import type { MatchItem } from "@/lib/matches";

type ScoreProb = { score: string; pct: number };

type Analysis = {
  homeName: string;
  awayName: string;
  league: string;
  expectedScore: string;
  topScores?: ScoreProb[];
  homeWinPct: number;
  drawPct: number;
  awayWinPct: number;
  over25Pct: number;
  bttsPct: number;
  recommendation: string;
  confidence: "عالية" | "متوسطة" | "منخفضة";
  riskLevel?: "منخفضة" | "متوسطة" | "مرتفعة";
  tacticalSummary?: string;
  homeForm: string[];
  awayForm: string[];
  homeXG: number;
  awayXG: number;
  insights: string[];
  usedAI?: boolean;
  dataSource: "live" | "baseline";
};

function FormDots({ form }: { form: string[] }) {
  if (form.length === 0) {
    return <span className="text-[10px] text-[#71717A]">غير متوفر</span>;
  }
  return (
    <div className="flex flex-wrap items-center justify-center gap-1" dir="ltr">
      {form.map((r, i) => (
        <span
          key={i}
          className={`flex h-4.5 w-4.5 items-center justify-center rounded text-[9px] font-black text-white sm:h-5 sm:w-5 sm:text-[10px] ${
            r === "W"
              ? "bg-emerald-600"
              : r === "D"
                ? "bg-amber-500"
                : "bg-[#FF1E38]"
          }`}
        >
          {r}
        </span>
      ))}
    </div>
  );
}

export default function MatchAnalysisModal({
  match,
  onClose,
}: {
  match: MatchItem;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError("");
    fetch("/api/matches/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        matchId: match.id,
        leagueCode: match.leagueCode,
        league: match.league,
        homeName: match.homeName,
        awayName: match.awayName,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!data?.ok || !data?.analysis) {
          setError(data?.error || "تعذّر إجراء التحليل");
          return;
        }
        setAnalysis(data.analysis);
      })
      .catch(() => setError("حدث خطأ أثناء الاتصال بخادم التحليل"))
      .finally(() => setLoading(false));
  }, [match]);

  async function copySummary() {
    if (!analysis) return;
    const text = [
      `📊 تحليل: ${analysis.homeName} × ${analysis.awayName}`,
      `🏆 ${analysis.league}`,
      `🎯 النتيجة المتوقعة: ${analysis.expectedScore}`,
      `📈 النسب: فوز ${analysis.homeName} ${analysis.homeWinPct}% | تعادل ${analysis.drawPct}% | فوز ${analysis.awayName} ${analysis.awayWinPct}%`,
      `⚽ أكثر من 2.5 هدف: ${analysis.over25Pct}% | تسجيل الفريقين: ${analysis.bttsPct}%`,
      `💡 التوصية الإحصائية: ${analysis.recommendation} (ثقة ${analysis.confidence})`,
      ...(analysis.tacticalSummary ? [`\n📝 ${analysis.tacticalSummary}`] : []),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto overflow-x-hidden rounded-3xl border border-[#262730] bg-[#111216] p-4 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-2 border-b border-[#262730] pb-4 sm:mb-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FF1E38]/15 text-[#FF3B52] sm:h-10 sm:w-10">
              <Sparkles className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h2 className="text-base font-black text-white sm:text-lg">
                  تحليل المباراة
                </h2>
                {analysis?.usedAI && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#FF1E38]/40 bg-[#FF1E38]/15 px-2 py-0.5 text-[10px] font-bold text-[#FF3B52]">
                    <Brain className="h-3 w-3 shrink-0" />
                    <span>مدعوم بالذكاء الاصطناعي</span>
                  </span>
                )}
              </div>
              <p className="mt-0.5 truncate text-xs text-[#B3B3BC]">{match.league}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#262730] bg-[#0A0A0D] text-white hover:border-[#FF1E38]"
            aria-label="إغلاق"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <Loader2 className="mb-3 h-10 w-10 animate-spin text-[#FF1E38]" />
            <p className="text-sm font-bold text-white">جاري تحليل الأرقام بالذكاء الاصطناعي...</p>
            <p className="mt-1 break-words px-2 text-xs text-[#B3B3BC]">
              {match.homeName} × {match.awayName}
            </p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-[#FF1E38]/40 bg-[#FF1E38]/10 p-6 text-center text-sm font-bold text-[#FF3B52]">
            {error}
          </div>
        ) : analysis ? (
          <div className="space-y-4 sm:space-y-5">
            <div className="neon-border overflow-hidden rounded-2xl bg-[#0A0A0D] p-3.5 sm:p-5">
              <div className="grid grid-cols-2 items-center gap-3 text-center sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
                {/* صاحب الأرض (يمين) */}
                <div className="order-2 flex min-w-0 flex-col items-center gap-2 sm:order-1">
                  {match.homeLogo && (
                    <img
                      src={match.homeLogo}
                      alt={match.homeName}
                      className="h-10 w-10 object-contain sm:h-12 sm:w-12"
                    />
                  )}
                  <p className="w-full break-words text-xs font-extrabold leading-tight text-white sm:text-sm">
                    {match.homeName}
                  </p>
                  <FormDots form={analysis.homeForm} />
                </div>

                {/* النتيجة المتوقعة (أعلى بالموبايل، وسط بالكمبيوتر) */}
                <div className="order-1 col-span-2 mx-auto w-full max-w-[200px] rounded-2xl border border-[#FF1E38]/40 bg-[#FF1E38]/10 px-4 py-2.5 sm:order-2 sm:col-span-1 sm:w-auto sm:max-w-none sm:px-5 sm:py-3">
                  <p className="text-[11px] font-bold text-[#FF3B52]">النتيجة المتوقعة</p>
                  <p className="mt-1 flex items-center justify-center gap-2 text-2xl font-black text-white sm:text-3xl">
                    <span>{analysis.expectedScore.split("-")[0]?.trim()}</span>
                    <span className="text-[#FF3B52]">-</span>
                    <span>{analysis.expectedScore.split("-")[1]?.trim()}</span>
                  </p>
                  <p className="mt-1 flex items-center justify-center gap-1.5 text-[10px] text-[#B3B3BC]">
                    <span>{analysis.homeXG}</span>
                    <span>-</span>
                    <span>{analysis.awayXG}</span>
                    <span className="mr-0.5">:xG</span>
                  </p>
                </div>

                {/* الضيف (يسار) */}
                <div className="order-3 flex min-w-0 flex-col items-center gap-2">
                  {match.awayLogo && (
                    <img
                      src={match.awayLogo}
                      alt={match.awayName}
                      className="h-10 w-10 object-contain sm:h-12 sm:w-12"
                    />
                  )}
                  <p className="w-full break-words text-xs font-extrabold leading-tight text-white sm:text-sm">
                    {match.awayName}
                  </p>
                  <FormDots form={analysis.awayForm} />
                </div>
              </div>

              {analysis.topScores && analysis.topScores.length > 0 && (
                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 border-t border-[#262730] pt-3">
                  <span className="text-[10px] font-bold text-[#71717A]">أرجح النتائج:</span>
                  {analysis.topScores.map((s) => (
                    <span
                      key={s.score}
                      className="rounded-lg border border-[#262730] bg-[#16171E] px-2.5 py-1 text-[11px] font-bold text-white"
                    >
                      {s.score} <span className="text-[#FF3B52]">({s.pct}%)</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {analysis.tacticalSummary && (
              <div className="rounded-2xl border border-[#262730] bg-[#0A0A0D] p-3.5 sm:p-4">
                <p className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold text-[#FF3B52]">
                  <Brain className="h-3.5 w-3.5" />
                  <span>الملخص التكتيكي</span>
                </p>
                <p className="text-xs leading-relaxed text-[#E4E4E7] sm:text-sm">
                  {analysis.tacticalSummary}
                </p>
              </div>
            )}

            <div className="space-y-3 rounded-2xl border border-[#262730] bg-[#0A0A0D] p-3.5 sm:p-4">
              <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] font-bold sm:text-xs">
                <div className="min-w-0 rounded-lg bg-[#16171E] px-1.5 py-1.5">
                  <p className="truncate text-[#B3B3BC]">{match.homeName}</p>
                  <p className="mt-0.5 font-black text-[#FF3B52]">{analysis.homeWinPct}%</p>
                </div>
                <div className="min-w-0 rounded-lg bg-[#16171E] px-1.5 py-1.5">
                  <p className="text-[#B3B3BC]">تعادل</p>
                  <p className="mt-0.5 font-black text-white">{analysis.drawPct}%</p>
                </div>
                <div className="min-w-0 rounded-lg bg-[#16171E] px-1.5 py-1.5">
                  <p className="truncate text-[#B3B3BC]">{match.awayName}</p>
                  <p className="mt-0.5 font-black text-emerald-400">{analysis.awayWinPct}%</p>
                </div>
              </div>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#16171E]">
                <div className="bg-[#FF1E38]" style={{ width: `${analysis.homeWinPct}%` }} />
                <div className="bg-[#52525B]" style={{ width: `${analysis.drawPct}%` }} />
                <div className="bg-emerald-500" style={{ width: `${analysis.awayWinPct}%` }} />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#262730] bg-[#0A0A0D] p-3.5 sm:p-4">
                <div className="flex items-center justify-between text-xs font-bold text-[#B3B3BC]">
                  <span>أكثر من 2.5 هدف</span>
                  <span className="text-sm font-black text-white">{analysis.over25Pct}%</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#16171E]">
                  <div className="h-full bg-[#FF1E38]" style={{ width: `${analysis.over25Pct}%` }} />
                </div>
              </div>
              <div className="rounded-2xl border border-[#262730] bg-[#0A0A0D] p-3.5 sm:p-4">
                <div className="flex items-center justify-between text-xs font-bold text-[#B3B3BC]">
                  <span>كلا الفريقين يسجل (BTTS)</span>
                  <span className="text-sm font-black text-white">{analysis.bttsPct}%</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#16171E]">
                  <div className="h-full bg-emerald-500" style={{ width: `${analysis.bttsPct}%` }} />
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#FF1E38]/40 bg-[#FF1E38]/10 p-3.5 sm:flex-row sm:items-center sm:p-4">
              <div className="flex min-w-0 items-center gap-3">
                <Target className="h-6 w-6 shrink-0 text-[#FF3B52]" />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-[#FF3B52]">التوصية الإحصائية</p>
                  <p className="break-words text-sm font-black text-white sm:text-base">
                    {analysis.recommendation}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full border border-[#FF1E38]/40 bg-[#0A0A0D] px-3 py-1 text-xs font-bold text-white">
                  الثقة: {analysis.confidence}
                </span>
                {analysis.riskLevel && (
                  <span className="rounded-full border border-[#262730] bg-[#0A0A0D] px-3 py-1 text-xs font-bold text-[#B3B3BC]">
                    المخاطرة: {analysis.riskLevel}
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#262730] bg-[#0A0A0D] p-3.5 sm:p-4">
              <h3 className="mb-2.5 flex items-center gap-2 text-sm font-extrabold text-white">
                <TrendingUp className="h-4 w-4 text-[#FF3B52]" />
                <span>نقاط القراءة الفنية</span>
              </h3>
              <ul className="space-y-1.5 text-xs leading-relaxed text-[#B3B3BC]">
                {analysis.insights.map((line, i) => (
                  <li key={i} className="break-words">• {line}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="flex items-center gap-1.5 text-[11px] text-[#71717A]">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                <span>تقديرات إحصائية مبنية على الأداء — النتائج غير مضمونة.</span>
              </p>
              <button
                type="button"
                onClick={copySummary}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF1E38] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#FF3B52]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "تم نسخ التحليل" : "نسخ ملخص التحليل"}</span>
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
