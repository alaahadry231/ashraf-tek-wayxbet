"use client";

import { ExternalLink } from "lucide-react";

export default function BotClickLink({
  botId,
  botName,
  href,
}: {
  botId: number;
  botName: string;
  href: string;
}) {
  function handleClick() {
    const payload = JSON.stringify({ botId, botName });
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/bots/click", blob);
    } else {
      fetch("/api/bots/click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF1E38] px-4 py-2.5 text-sm font-bold text-white shadow-[0_0_16px_rgba(255,30,56,0.3)] transition hover:bg-[#FF3B52]"
    >
      <span>تشغيل البوت</span>
      <ExternalLink className="h-4 w-4" />
    </a>
  );
}
