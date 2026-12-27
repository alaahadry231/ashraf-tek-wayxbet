"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bell, Bot, Loader2, Plus, Trash2 } from "lucide-react";

type NotifRow = {
  id: number;
  title: string;
  body: string;
  link: string | null;
  bot_id?: number | null;
  bot_name?: string | null;
  bot_link?: string | null;
  created_at: string;
};

type BotOption = {
  id: number;
  name: string;
};

export default function AdminNotificationsClient({
  initialNotifications,
}: {
  initialNotifications: NotifRow[];
}) {
  const [items, setItems] = useState<NotifRow[]>(initialNotifications);
  const [bots, setBots] = useState<BotOption[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [selectedBotId, setSelectedBotId] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/admin/bots")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.bots)) {
          setBots(data.bots);
        }
      })
      .catch(() => {});
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          body,
          link,
          bot_id: selectedBotId ? Number(selectedBotId) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(`خطأ: ${data.error}`);
        return;
      }
      setItems((prev) => [data.notification, ...prev]);
      setTitle("");
      setBody("");
      setLink("");
      setSelectedBotId("");
      setMessage("تم نشر الإشعار بنجاح!");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("متأكد من حذف هاد الإشعار؟")) return;
    const res = await fetch(`/api/admin/notifications?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((n) => n.id !== id));
      setMessage("تم حذف الإشعار.");
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/admin"
          className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#FF3B52] hover:underline"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          <span>العودة للوحة التحكم</span>
        </Link>
        <h1 className="text-2xl font-black text-white sm:text-3xl">إدارة الإشعارات</h1>
      </div>

      <form onSubmit={handleAdd} className="card-surface mb-10 space-y-4 rounded-2xl p-6">
        <h2 className="text-lg font-extrabold text-white">نشر إشعار جديد</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="عنوان الإشعار"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF1E38]"
          />
          <input
            type="url"
            placeholder="رابط اختياري (مثال: رابط القناة أو بكج)"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            className="rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF1E38]"
            dir="ltr"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#B3B3BC]">
            إرفاق بوت مع الإشعار (اختياري)
          </label>
          <select
            value={selectedBotId}
            onChange={(e) => setSelectedBotId(e.target.value)}
            className="w-full rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF1E38]"
          >
            <option value="">بدون بوت مرفق</option>
            {bots.map((bot) => (
              <option key={bot.id} value={bot.id}>
                {bot.name}
              </option>
            ))}
          </select>
        </div>

        <textarea
          rows={3}
          required
          placeholder="نص الإشعار أو التنبيه للزوار..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF1E38]"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-[#FF1E38] px-6 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#FF3B52] disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            <span>نشر الإشعار</span>
          </button>
        </div>
        {message && (
          <div className="rounded-xl border border-[#FF1E38]/40 bg-[#FF1E38]/10 px-4 py-2.5 text-xs font-bold text-[#FF3B52]">
            {message}
          </div>
        )}
      </form>

      <h2 className="mb-4 text-lg font-extrabold text-white">الإشعارات الحالية ({items.length})</h2>
      {items.length === 0 ? (
        <div className="card-surface rounded-2xl p-10 text-center text-sm text-[#B3B3BC]">
          <Bell className="mx-auto mb-2 h-8 w-8 text-[#FF3B52]/70" />
          ما في إشعارات منشورة لسا.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className="card-surface flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center"
            >
              <div>
                <h3 className="font-extrabold text-white">{n.title}</h3>
                <p className="mt-1 whitespace-pre-line text-sm text-[#B3B3BC]">{n.body}</p>
                {n.bot_name && (
                  <span className="mt-2 inline-flex items-center gap-1 rounded-lg border border-[#FF1E38]/40 bg-[#FF1E38]/10 px-2.5 py-1 text-[11px] font-bold text-[#FF3B52]">
                    <Bot className="h-3 w-3" />
                    <span>بوت مرفق: {n.bot_name}</span>
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleDelete(n.id)}
                className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#262730] bg-[#0A0A0D] px-3 py-2 text-xs font-bold text-[#B3B3BC] hover:border-[#FF1E38] hover:text-[#FF3B52]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>حذف</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
