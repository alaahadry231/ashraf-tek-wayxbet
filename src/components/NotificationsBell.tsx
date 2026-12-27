"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, Bot, ExternalLink, X } from "lucide-react";

type Notif = {
  id: number;
  title: string;
  body: string;
  link: string | null;
  bot_id?: number | null;
  bot_name?: string | null;
  bot_link?: string | null;
  created_at: string;
};

export default function NotificationsBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notif[]>([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((data) => {
        const list: Notif[] = Array.isArray(data.notifications)
          ? data.notifications
          : [];
        setItems(list);
        const lastSeen = Number(localStorage.getItem("ashraf_last_notif_id") || "0");
        setUnread(list.filter((n) => n.id > lastSeen).length);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  function toggleOpen() {
    setOpen((v) => {
      const next = !v;
      if (next && items.length > 0) {
        const maxId = Math.max(...items.map((n) => n.id));
        localStorage.setItem("ashraf_last_notif_id", String(maxId));
        setUnread(0);
      }
      return next;
    });
  }

  function trackBotClick(botId?: number | null, botName?: string | null) {
    if (!botId) return;
    fetch("/api/bots/click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ botId, botName: botName || "" }),
      keepalive: true,
    }).catch(() => {});
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={toggleOpen}
        aria-label="الإشعارات"
        className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-[#262730] bg-[#16171E] text-[#B3B3BC] transition hover:border-[#FF1E38]/50 hover:text-white"
      >
        <Bell className="h-4.5 w-4.5" />
        {unread > 0 && (
          <span className="absolute -left-1 -top-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#FF1E38] px-1 text-[10px] font-black text-white shadow-[0_0_10px_rgba(255,30,56,0.7)]">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed left-4 right-4 top-20 z-50 rounded-2xl border border-[#262730] bg-[#111216] p-3 shadow-2xl sm:absolute sm:left-0 sm:right-auto sm:top-12 sm:w-80">
          <div className="mb-2 flex items-center justify-between border-b border-[#262730] pb-2">
            <span className="text-sm font-extrabold text-white">الإشعارات</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[#71717A] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {items.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#B3B3BC]">
              لا توجد إشعارات حالياً.
            </p>
          ) : (
            <div className="max-h-80 space-y-2 overflow-y-auto pl-1">
              {items.map((n) => (
                <div
                  key={n.id}
                  className="rounded-xl border border-[#262730] bg-[#0A0A0D] p-3"
                >
                  <p className="text-xs font-extrabold text-white">{n.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#B3B3BC]">
                    {n.body}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    {n.bot_link && (
                      <a
                        href={n.bot_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackBotClick(n.bot_id, n.bot_name)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF1E38] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#FF3B52]"
                      >
                        <Bot className="h-3 w-3" />
                        <span>تشغيل {n.bot_name || "البوت"}</span>
                      </a>
                    )}
                    {n.link && (
                      <a
                        href={n.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FF3B52] hover:underline"
                      >
                        <span>عرض التفاصيل</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
