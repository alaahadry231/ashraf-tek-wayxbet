import { connection } from "next/server";

export type MatchItem = {
  id: string;
  league: string;
  leagueCode: string;
  homeName: string;
  homeLogo: string | null;
  homeScore: string | null;
  awayName: string;
  awayLogo: string | null;
  awayScore: string | null;
  kickoff: string;
  status: "upcoming" | "live" | "finished";
  statusLabel: string;
};

const LEAGUES = [
  { code: "uefa.champions", name: "دوري أبطال أوروبا" },
  { code: "eng.1", name: "الدوري الإنكليزي" },
  { code: "esp.1", name: "الدوري الإسباني" },
  { code: "ita.1", name: "الدوري الإيطالي" },
  { code: "ger.1", name: "الدوري الألماني" },
  { code: "fra.1", name: "الدوري الفرنسي" },
];

function getDateParam(dayOffset: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + dayOffset);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}${m}${day}`;
}

export async function getMatchesForDay(dayOffset: 0 | 1): Promise<MatchItem[]> {
  await connection();
  const dateParam = getDateParam(dayOffset);

  const results = await Promise.all(
    LEAGUES.map(async (league) => {
      try {
        const res = await fetch(
          `https://site.api.espn.com/apis/site/v2/sports/soccer/${league.code}/scoreboard?dates=${dateParam}`,
          { next: { revalidate: 120 } }
        );
        if (!res.ok) return [] as MatchItem[];
        const data = await res.json();
        const events = Array.isArray(data?.events) ? data.events : [];

        return events.map((ev: any): MatchItem => {
          const comp = ev?.competitions?.[0];
          const competitors = Array.isArray(comp?.competitors) ? comp.competitors : [];
          const home = competitors.find((c: any) => c.homeAway === "home") || competitors[0];
          const away = competitors.find((c: any) => c.homeAway === "away") || competitors[1];

          const state = ev?.status?.type?.state;
          const shortDetail = ev?.status?.type?.shortDetail || "";

          let status: MatchItem["status"] = "upcoming";
          let statusLabel = "قادمة";
          if (state === "in") {
            status = "live";
            statusLabel = shortDetail || "مباشر";
          } else if (state === "post") {
            status = "finished";
            statusLabel = "انتهت";
          }

          return {
            id: String(ev.id),
            league: league.name,
            leagueCode: league.code,
            homeName: home?.team?.displayName || home?.team?.name || "فريق 1",
            homeLogo: home?.team?.logo || null,
            homeScore: state === "pre" ? null : String(home?.score ?? "0"),
            awayName: away?.team?.displayName || away?.team?.name || "فريق 2",
            awayLogo: away?.team?.logo || null,
            awayScore: state === "pre" ? null : String(away?.score ?? "0"),
            kickoff: ev?.date || "",
            status,
            statusLabel,
          };
        });
      } catch {
        return [] as MatchItem[];
      }
    })
  );

  return results
    .flat()
    .sort((a, b) => new Date(a.kickoff).getTime() - new Date(b.kickoff).getTime());
}
