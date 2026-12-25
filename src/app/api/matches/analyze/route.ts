import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

type AnalysisResult = {
  homeName: string;
  awayName: string;
  league: string;
  expectedScore: string;
  homeWinPct: number;
  drawPct: number;
  awayWinPct: number;
  over25Pct: number;
  bttsPct: number;
  recommendation: string;
  confidence: "عالية" | "متوسطة" | "منخفضة";
  homeForm: string[];
  awayForm: string[];
  homeXG: number;
  awayXG: number;
  insights: string[];
  tacticalSummary?: string;
  riskLevel?: "منخفضة" | "متوسطة" | "مرتفعة";
  usedAI: boolean;
  dataSource: "live" | "baseline";
};

function parseForm(formStr: unknown): string[] {
  if (typeof formStr !== "string") return [];
  return formStr
    .toUpperCase()
    .split("")
    .filter((c) => c === "W" || c === "D" || c === "L")
    .slice(-5);
}

function formScore(form: string[]): number {
  if (form.length === 0) return 0;
  let pts = 0;
  for (const r of form) {
    if (r === "W") pts += 3;
    else if (r === "D") pts += 1;
  }
  return pts / (form.length * 3);
}

function parseRecordStats(recordSummary: unknown): { w: number; d: number; l: number; pct: number } | null {
  if (typeof recordSummary !== "string") return null;
  const parts = recordSummary.split("-").map((n) => Number(n.trim()));
  if (parts.length < 3 || parts.some((n) => Number.isNaN(n))) return null;
  const [w, d, l] = parts;
  const total = w + d + l;
  if (total <= 0) return null;
  return { w, d, l, pct: (w * 3 + d) / (total * 3) };
}

function factorial(n: number): number {
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function poisson(lambda: number, k: number): number {
  return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
}

function computeModel(
  homeName: string,
  awayName: string,
  league: string,
  homeForm: string[],
  awayForm: string[],
  homeRecPct: number | null,
  awayRecPct: number | null,
  dataSource: "live" | "baseline",
  hasOddsHomeProb: number | null,
  hasOddsAwayProb: number | null
): AnalysisResult {
  const baseHome = 1.48;
  const baseAway = 1.18;

  const hStrength =
    homeRecPct !== null
      ? homeRecPct
      : homeForm.length > 0
        ? formScore(homeForm)
        : 0.5;
  const aStrength =
    awayRecPct !== null
      ? awayRecPct
      : awayForm.length > 0
        ? formScore(awayForm)
        : 0.5;

  const diff = hStrength - aStrength;
  let homeXG = Math.max(0.45, Math.min(3.1, baseHome + diff * 1.15));
  let awayXG = Math.max(0.4, Math.min(2.8, baseAway - diff * 1.05));

  if (hasOddsHomeProb && hasOddsAwayProb) {
    const oddsDiff = hasOddsHomeProb - hasOddsAwayProb;
    homeXG = Math.max(0.45, Math.min(3.2, homeXG + oddsDiff * 0.45));
    awayXG = Math.max(0.4, Math.min(2.9, awayXG - oddsDiff * 0.45));
  }

  let homeWin = 0;
  let draw = 0;
  let awayWin = 0;
  let over25 = 0;
  let btts = 0;
  let bestH = 1;
  let bestA = 1;
  let bestP = -1;

  for (let h = 0; h <= 5; h++) {
    const ph = poisson(homeXG, h);
    for (let a = 0; a <= 5; a++) {
      const pa = poisson(awayXG, a);
      const p = ph * pa;
      if (h > a) homeWin += p;
      else if (h === a) draw += p;
      else awayWin += p;

      if (h + a >= 3) over25 += p;
      if (h >= 1 && a >= 1) btts += p;

      if (p > bestP) {
        bestP = p;
        bestH = h;
        bestA = a;
      }
    }
  }

  const totalP = homeWin + draw + awayWin || 1;
  const homeWinPct = Math.round((homeWin / totalP) * 100);
  const drawPct = Math.round((draw / totalP) * 100);
  const awayWinPct = Math.max(0, 100 - homeWinPct - drawPct);

  const over25Pct = Math.round(Math.min(92, Math.max(12, over25 * 100)));
  const bttsPct = Math.round(Math.min(90, Math.max(15, btts * 100)));

  let recommendation = "";
  let confidence: AnalysisResult["confidence"] = "متوسطة";
  const maxWin = Math.max(homeWinPct, awayWinPct, drawPct);

  if (homeWinPct >= 56) {
    recommendation = `فوز ${homeName} (1)`;
    confidence = homeWinPct >= 66 ? "عالية" : "متوسطة";
  } else if (awayWinPct >= 54) {
    recommendation = `فوز ${awayName} (2)`;
    confidence = awayWinPct >= 64 ? "عالية" : "متوسطة";
  } else if (homeWinPct >= awayWinPct + 8) {
    recommendation = `${homeName} أو تعادل (1X)`;
    confidence = "متوسطة";
  } else if (awayWinPct >= homeWinPct + 8) {
    recommendation = `${awayName} أو تعادل (X2)`;
    confidence = "متوسطة";
  } else if (over25Pct >= 58) {
    recommendation = "أكثر من 2.5 هدف (Over 2.5)";
    confidence = "متوسطة";
  } else {
    recommendation = "أقل من 2.5 هدف أو تعادل (Under 2.5)";
    confidence = maxWin < 42 ? "منخفضة" : "متوسطة";
  }

  const insights: string[] = [];
  if (homeForm.length > 0 && awayForm.length > 0) {
    const hw = homeForm.filter((x) => x === "W").length;
    const aw = awayForm.filter((x) => x === "W").length;
    insights.push(
      `آخر ${homeForm.length} مباريات: ${homeName} فاز بـ ${hw}، و${awayName} فاز بـ ${aw}.`
    );
  }
  insights.push(
    `الأهداف المتوقعة (xG): ${homeName} (${homeXG.toFixed(2)}) مقابل ${awayName} (${awayXG.toFixed(2)}).`
  );
  insights.push(
    over25Pct >= 55
      ? `الإحصائيات تميل لمباراة مفتوحة هجومياً باحتمال ${over25Pct}% لتجاوز 2.5 هدف.`
      : `الإحصائيات تميل لمباراة حذرة دفاعياً باحتمال ${100 - over25Pct}% لأقل من 2.5 هدف.`
  );
  insights.push(
    bttsPct >= 54
      ? `احتمال تسجيل الفريقين (BTTS) مرتفع نسبياً (${bttsPct}%).`
      : `أحد الفريقين قد يخرج بشباك نظيفة (احتمال تسجيل الفريقين ${bttsPct}%).`
  );

  return {
    homeName,
    awayName,
    league,
    expectedScore: `${bestH} - ${bestA}`,
    homeWinPct,
    drawPct,
    awayWinPct,
    over25Pct,
    bttsPct,
    recommendation,
    confidence,
    homeForm,
    awayForm,
    homeXG: Number(homeXG.toFixed(2)),
    awayXG: Number(awayXG.toFixed(2)),
    insights,
    usedAI: false,
    dataSource,
  };
}

async function enhanceWithGemini(
  base: AnalysisResult,
  homeRecordText: string | null,
  awayRecordText: string | null
): Promise<AnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return base;

  const prompt = `
أنت محلل كرة قدم إحصائي وتكتيكي محترف.
حلّل المباراة التالية اعتماداً على البيانات المتاحة فقط بدون اختلاق إصابات أو أخبار غير مذكورة، وأرجع النتيجة بصيغة JSON فقط بدون أي نص خارج JSON:

المباراة: ${base.homeName} (صاحب الأرض) ضد ${base.awayName} (الضيف)
البطولة: ${base.league}
سجل ${base.homeName}: ${homeRecordText || "غير متوفر"} | آخر 5 نتائج: ${base.homeForm.join("-") || "غير متوفر"}
سجل ${base.awayName}: ${awayRecordText || "غير متوفر"} | آخر 5 نتائج: ${base.awayForm.join("-") || "غير متوفر"}
النموذج الإحصائي (Poisson):
- xG: ${base.homeName} ${base.homeXG} - ${base.awayName} ${base.awayXG}
- فوز صاحب الأرض: ${base.homeWinPct}% | تعادل: ${base.drawPct}% | فوز الضيف: ${base.awayWinPct}%
- أكثر من 2.5 هدف: ${base.over25Pct}% | تسجيل الفريقين (BTTS): ${base.bttsPct}%
- النتيجة الإحصائية الأقرب: ${base.expectedScore}

أرجع JSON بهذا الشكل الحرفي:
{
  "tacticalSummary": "ملخص تكتيكي احترافي من 2 إلى 3 جمل بالعربية الفصحى السلسة يشرح سيناريو المباراة المتوقع.",
  "expectedScore": "مثال: 2 - 1",
  "recommendation": "توصية إحصائية واضحة ومختصرة بالعربية (مثل: فوز ريال مدريد أو أكثر من 2.5 هدف)",
  "confidence": "عالية أو متوسطة أو منخفضة",
  "riskLevel": "منخفضة أو متوسطة أو مرتفعة",
  "insights": ["نقطة تحليلية 1", "نقطة تحليلية 2", "نقطة تحليلية 3", "نقطة تحليلية 4"]
}
`.trim();

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.4,
          },
        }),
      }
    );

    if (!res.ok) return base;
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return base;

    const parsed = JSON.parse(rawText);
    const validConf = ["عالية", "متوسطة", "منخفضة"].includes(parsed.confidence)
      ? parsed.confidence
      : base.confidence;
    const validRisk = ["منخفضة", "متوسطة", "مرتفعة"].includes(parsed.riskLevel)
      ? parsed.riskLevel
      : undefined;

    return {
      ...base,
      expectedScore:
        typeof parsed.expectedScore === "string" && parsed.expectedScore.includes("-")
          ? parsed.expectedScore.trim()
          : base.expectedScore,
      recommendation:
        typeof parsed.recommendation === "string" && parsed.recommendation.trim()
          ? parsed.recommendation.trim()
          : base.recommendation,
      confidence: validConf,
      riskLevel: validRisk,
      tacticalSummary:
        typeof parsed.tacticalSummary === "string" ? parsed.tacticalSummary.trim() : undefined,
      insights:
        Array.isArray(parsed.insights) && parsed.insights.length > 0
          ? parsed.insights.map((s: any) => String(s)).slice(0, 5)
          : base.insights,
      usedAI: true,
    };
  } catch {
    return base;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const matchId = String(body.matchId ?? "").trim();
    const leagueCode = String(body.leagueCode ?? "").trim();
    const league = String(body.league ?? "").trim() || "مباراة كرة قدم";
    const homeName = String(body.homeName ?? "الفريق الأول").trim();
    const awayName = String(body.awayName ?? "الفريق الثاني").trim();

    if (!matchId || !leagueCode) {
      return NextResponse.json({ error: "بيانات المباراة ناقصة" }, { status: 400 });
    }

    sql`
      INSERT INTO analysis_clicks (match_title, source)
      VALUES (${`${homeName} vs ${awayName}`}, 'web')
    `.catch(() => {});

    let homeForm: string[] = [];
    let awayForm: string[] = [];
    let homeRecPct: number | null = null;
    let awayRecPct: number | null = null;
    let homeRecordText: string | null = null;
    let awayRecordText: string | null = null;
    let dataSource: "live" | "baseline" = "baseline";
    let oddsHomeProb: number | null = null;
    let oddsAwayProb: number | null = null;

    try {
      const res = await fetch(
        `https://site.api.espn.com/apis/site/v2/sports/soccer/${leagueCode}/summary?event=${matchId}`,
        { next: { revalidate: 300 } }
      );

      if (res.ok) {
        const data = await res.json();
        const comps = data?.header?.competitions?.[0]?.competitors;
        if (Array.isArray(comps)) {
          const home = comps.find((c: any) => c.homeAway === "home") || comps[0];
          const away = comps.find((c: any) => c.homeAway === "away") || comps[1];

          homeForm = parseForm(home?.form);
          awayForm = parseForm(away?.form);

          homeRecordText = home?.record?.[0]?.displayValue ?? null;
          awayRecordText = away?.record?.[0]?.displayValue ?? null;

          const hRec = parseRecordStats(homeRecordText);
          const aRec = parseRecordStats(awayRecordText);
          if (hRec) homeRecPct = hRec.pct;
          if (aRec) awayRecPct = aRec.pct;

          if (homeForm.length > 0 || awayForm.length > 0 || hRec || aRec) {
            dataSource = "live";
          }
        }

        const pickcenter = data?.pickcenter?.[0];
        const homeOdds = Number(pickcenter?.homeTeamOdds?.moneyLine);
        const awayOdds = Number(pickcenter?.awayTeamOdds?.moneyLine);
        if (!Number.isNaN(homeOdds) && !Number.isNaN(awayOdds) && homeOdds !== 0 && awayOdds !== 0) {
          const toProb = (ml: number) =>
            ml > 0 ? 100 / (ml + 100) : Math.abs(ml) / (Math.abs(ml) + 100);
          oddsHomeProb = toProb(homeOdds);
          oddsAwayProb = toProb(awayOdds);
          dataSource = "live";
        }
      }
    } catch {}

    const baseAnalysis = computeModel(
      homeName,
      awayName,
      league,
      homeForm,
      awayForm,
      homeRecPct,
      awayRecPct,
      dataSource,
      oddsHomeProb,
      oddsAwayProb
    );

    const analysis = await enhanceWithGemini(baseAnalysis, homeRecordText, awayRecordText);
    return NextResponse.json({ ok: true, analysis });
  } catch {
    return NextResponse.json({ error: "تعذّر تحليل المباراة حالياً" }, { status: 500 });
  }
}
