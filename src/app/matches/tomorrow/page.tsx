import { getMatchesForDay } from "@/lib/matches";
import MatchesBoard from "@/components/MatchesBoard";

export const instant = false;

export default async function TomorrowMatchesPage() {
  const matches = await getMatchesForDay(1);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white sm:text-4xl">مباريات الغد</h1>
        <p className="mt-2 text-sm text-[#B3B3BC]">
          جدول مباريات الغد في أهم البطولات الأوروبية بتوقيت دمشق.
        </p>
      </div>
      <MatchesBoard matches={matches} activeDay="tomorrow" />
    </div>
  );
}
