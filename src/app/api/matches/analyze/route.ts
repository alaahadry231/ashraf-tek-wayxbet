import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

type ScoreProb = { score: string; pct: number };

type AnalysisResult = {
  homeName: string;
  awayName: string;
  league: string;
  expectedScore: string;
  topScores: ScoreProb[];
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
  aiModel?: string;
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
  if (form.length === 0) return 0.5;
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

type TeamStandings = {
  rank: number | null;
  gp: number;
  gf: number;
  ga: number;
  pts: number;
};

async function fetchStandingsMap(leagueCode: string) {

  const map = new Map<string, TeamStandings>();
  try {
    const res = await fetch(
      `https://site.api.espn.com/apis/v2/sports/soccer/${leagueCode}/standings`,
      { next: { revalidate: 1800 } }
    );
    if (!res.ok) return map;
    const data = await res.json();
    const entries = data?.children?.[0]?.standings?.entries;
    if (!Array.isArray(entries)) return map;

    for (const entry of entries) {
      const teamName = String(entry?.team?.displayName || entry?.team?.name || "").toLowerCase();
      if (!teamName) continue;
      const stats = Array.isArray(entry?.stats) ? entry.stats : [];
      const getStat = (name: string) =>
        Number(stats.find((s: any) => s.name === name)?.value ?? 0);

      map.set(teamName, {
        rank: getStat("rank") || null,
        gp: getStat("gamesPlayed"),
        gf: getStat("pointsFor"),
        ga: getStat("pointsAgainst"),
        pts: getStat("points"),
      });
    }
  } catch {}
  return map;
}

function computeModel(
  homeName: string,
  awayName: string,
  league: string,
  homeForm: string[],
  awayForm: string[],
  homeRecPct: number | null,
  awayRecPct: number | null,
  homeStand: TeamStandings | null,
  awayStand: TeamStandings | null,
  dataSource: "live" | "baseline",
  hasOddsHomeProb: number | null,
  hasOddsAwayProb: number | null
): AnalysisResult {
  const leagueAvgHome = 1.48;
  const leagueAvgAway = 1.18;

  // حساب الأهداف المتوقعة باستخدام القوة الهجومية والدفاعية الفعلية من جدول الترتيب
  let homeXG = leagueAvgHome;
  let awayXG = leagueAvgAway;

  if (homeStand && awayStand && homeStand.gp >= 3 && awayStand.gp >= 3) {
    const hAttack = (homeStand.gf / homeStand.gp) / 1.35;
    const hDefense = (homeStand.ga / homeStand.gp) / 1.35;
    const aAttack = (awayStand.gf / awayStand.gp) / 1.35;
    const aDefense = (awayStand.ga / awayStand.gp) / 1.35;

    homeXG = leagueAvgHome * hAttack * aDefense;
    awayXG = leagueAvgAway * aAttack * hDefense;

    // تعديل خفيف بالفورمة الأخيرة (وزن 25%)
    const formDiff = formScore(homeForm) - formScore(awayForm);
    homeXG += formDiff * 0.35;
    awayXG -= formDiff * 0.30;
  } else {
    const hStrength = homeRecPct ?? formScore(homeForm);
    const aStrength = awayRecPct ?? formScore(awayForm);
    const diff = hStrength - aStrength;
    homeXG = leagueAvgHome + diff * 1.15;
    awayXG = leagueAvgAway - diff * 1.05;
  }

  // دمج احتمالات السوق إن وجدت
  if (hasOddsHomeProb && hasOddsAwayProb) {
    const oddsDiff = hasOddsHomeProb - hasOddsAwayProb;
    homeXG += oddsDiff * 0.4;
    awayXG -= oddsDiff * 0.4;
  }

  homeXG = Math.max(0.4, Math.min(3.3, homeXG));
  awayXG = Math.max(0.35, Math.min(3.0, awayXG));

  let homeWin = 0;
  let draw = 0;
  let awayWin = 0;
  let over25 = 0;
  let btts = 0;
  const allScores: { score: string; p: number }[] = [];

  for (let h = 0; h <= 6; h++) {
    const ph = poisson(homeXG, h);
    for (let a = 0; a <= 6; a++) {
      const pa = poisson(awayXG, a);
      const p = ph * pa;
      if (h > a) homeWin += p;
      else if (h === a) draw += p;
      else awayWin += p;
      if (h + a >= 3) over25 += p;
      if (h >= 1 && a >= 1) btts += p;
      allScores.push({ score: `${h} - ${a}`, p });
    }
  }

  allScores.sort((a, b) => b.p - a.p);
  const topScores: ScoreProb[] = allScores.slice(0, 3).map((s) => ({
    score: s.score,
    pct: Math.round(s.p * 100),
  }));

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
    recommendation = "أقل من 2.5 هدف (Under 2.5)";
    confidence = maxWin < 42 ? "منخفضة" : "متوسطة";
  }

  const insights: string[] = [];
  if (homeStand && awayStand && homeStand.gp > 0 && awayStand.gp > 0) {
    insights.push(
      `الترتيب: ${homeName} المركز ${homeStand.rank ?? "-"} (${homeStand.gf} هدف له / ${homeStand.ga} عليه)، مقابل ${awayName} المركز ${awayStand.rank ?? "-"} (${awayStand.gf} له / ${awayStand.ga} عليه).`
    );
  }
  insights.push(
    `الأهداف المتوقعة (xG): ${homeName} (${homeXG.toFixed(2)}) مقابل ${awayName} (${awayXG.toFixed(2)}).`
  );
  insights.push(
    `أقرب 3 نتائج محتملة: ${topScores.map((s) => `${s.score} (${s.pct}%)`).join("، ")}.`
  );
  insights.push(
    over25Pct >= 55
      ? `تميل لمباراة مفتوحة باحتمال ${over25Pct}% لأكثر من 2.5 هدف، و${bttsPct}% لتسجيل الفريقين.`
      : `تميل لمباراة متوازنة أو دفاعية باحتمال ${100 - over25Pct}% لأقل من 2.5 هدف.`
  );

  return {
    homeName,
    awayName,
    league,
    expectedScore: topScores[0]?.score || "1 - 0",
    topScores,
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

async function callGemini(model: string, apiKey: string, prompt: string) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
        },
      }),
    }
  );
  if (!res.ok) return null;
  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return rawText ? JSON.parse(rawText) : null;
}

async function enhanceWithGemini(
  base: AnalysisResult,
  homeRecordText: string | null,
  awayRecordText: string | null,
  homeStand: TeamStandings | null,
  awayStand: TeamStandings | null,
  h2hText: string
): Promise<AnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return base;

  const prompt = `
أنت كبير محللي كرة قدم إحصائي وتكتيكي.
استخدم فقط البيانات التالية (بدون اختلاق إصابات أو أخبار غير مذكورة) لتقديم أدق تحليل ممكن بصيغة JSON فقط:

المباراة: ${base.homeName} (صاحب الأرض) ضد ${base.awayName} (الضيف)
البطولة: ${base.league}
${base.homeName}: الترتيب ${homeStand?.rank ?? "غير متوفر"} | السجل ${homeRecordText ?? "غير متوفر"} | الأهداف له/عليه: ${homeStand ? `${homeStand.gf}/${homeStand.ga}` : "غير متوفر"} | آخر 5: ${base.homeForm.join("-") || "غير متوفر"}
${base.awayName}: الترتيب ${awayStand?.rank ?? "غير متوفر"} | السجل ${awayRecordText ?? "غير متوفر"} | الأهداف له/عليه: ${awayStand ? `${awayStand.gf}/${awayStand.ga}` : "غير متوفر"} | آخر 5: ${base.awayForm.join("-") || "غير متوفر"}
المواجهات المباشرة: ${h2hText || "غير متوفرة"}
النموذج الرياضي (Poisson + جدول الترتيب):
- xG: ${base.homeName} ${base.homeXG} - ${base.awayName} ${base.awayXG}
- فوز ${base.homeName}: ${base.homeWinPct}% | تعادل: ${base.drawPct}% | فوز ${base.awayName}: ${base.awayWinPct}%
- أكثر من 2.5 هدف: ${base.over25Pct}% | تسجيل الفريقين: ${base.bttsPct}%
- أقرب 3 نتائج إحصائياً: ${base.topScores.map((s) => `${s.score} (${s.pct}%)`).join(" | ")}

قواعد صارمة:
- expectedScore بصيغة "أهداف ${base.homeName} - أهداف ${base.awayName}" (مثال: "2 - 1") ويجب أن يتطابق منطقياً مع tacticalSummary وrecommendation.
- أرجع JSON فقط:
{
  "tacticalSummary": "ملخص تكتيكي احترافي من 2-3 جمل بالعربية الفصحى السلسة.",
  "expectedScore": "H - A",
  "recommendation": "توصية إحصائية واضحة ومحددة بالعربية",
  "confidence": "عالية أو متوسطة أو منخفضة",
  "riskLevel": "منخفضة أو متوسطة أو مرتفعة",
  "insights": ["نقطة 1", "نقطة 2", "نقطة 3", "نقطة 4"]
}
`.trim();

  const models = ["gemini-3.8-flash", "gemini-3.5-flash-lite"];
  for (const model of models) {
    try {
      const parsed = await callGemini(model, apiKey, prompt);
      if (!parsed) continue;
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
        confidence: ["عالية", "متوسطة", "منخفضة"].includes(parsed.confidence)
          ? parsed.confidence
          : base.confidence,
        riskLevel: ["منخفضة", "متوسطة", "مرتفعة"].includes(parsed.riskLevel)
          ? parsed.riskLevel
          : undefined,
        tacticalSummary:
          typeof parsed.tacticalSummary === "string" ? parsed.tacticalSummary.trim() : undefined,
        insights:
          Array.isArray(parsed.insights) && parsed.insights.length > 0
            ? parsed.insights.map((s: any) => String(s)).slice(0, 5)
            : base.insights,
        usedAI: true,
        aiModel: model,
      };
    } catch {
      continue;
    }
  }
  return base;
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
    let h2hText = "";
    let dataSource: "live" | "baseline" = "baseline";
    let oddsHomeProb: number | null = null;
    let oddsAwayProb: number | null = null;

    const [summaryRes, standingsMap] = await Promise.all([
      fetch(
        `https://site.api.espn.com/apis/site/v2/sports/soccer/${leagueCode}/summary?event=${matchId}`,
        { next: { revalidate: 300 } }
      ).catch(() => null),
      fetchStandingsMap(leagueCode),
    ]);

    if (summaryRes && summaryRes.ok) {
      const data = await summaryRes.json();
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

      const h2h = data?.headToHeadGames?.[0]?.events;
      if (Array.isArray(h2h) && h2h.length > 0) {
        h2hText = h2h
          .slice(0, 5)
          .map((g: any) => `${g?.score || ""}`)
          .filter(Boolean)
          .join(" | ");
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

    const homeStand = standingsMap.get(homeName.toLowerCase()) || null;
    const awayStand = standingsMap.get(awayName.toLowerCase()) || null;
    if (homeStand || awayStand) dataSource = "live";

    const baseAnalysis = computeModel(
      homeName,
      awayName,
      league,
      homeForm,
      awayForm,
      homeRecPct,
      awayRecPct,
      homeStand,
      awayStand,
      dataSource,
      oddsHomeProb,
      oddsAwayProb
    );

    const analysis = await enhanceWithGemini(
      baseAnalysis,
      homeRecordText,
      awayRecordText,
      homeStand,
      awayStand,
      h2hText
    );
    return NextResponse.json({ ok: true, analysis });
  } catch {
    return NextResponse.json({ error: "تعذّر تحليل المباراة حالياً" }, { status: 500 });
  }
}
