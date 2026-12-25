import { getMatchesForDay } from "@/lib/matches";
import MatchesBoard from "@/components/MatchesBoard";

export const instant = false;

export default async function MatchesPage() {
  const matches = await getMatchesForDay(0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white sm:text-4xl">مباريات اليوم</h1>
        <p className="mt-2 text-sm text-[#B3B3BC]">
          مواعيد ونتائج أهم البطولات الأوروبية بتوقيت دمشق.
        </p>
      </div>
      <MatchesBoard matches={matches} activeDay="today" />
    </div>
  );
}
