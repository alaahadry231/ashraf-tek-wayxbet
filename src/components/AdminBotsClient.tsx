"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Bot, ExternalLink, Loader2, Pencil, Plus, Save, Trash2, X } from "lucide-react";

type BotRow = {
  id: number;
  name: string;
  description: string | null;
  link: string;
  image_url: string | null;
  category: string;
};

export default function AdminBotsClient({ initialBots }: { initialBots: BotRow[] }) {
  const [bots, setBots] = useState<BotRow[]>(initialBots);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [link, setLink] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function resetForm() {
    setEditingId(null);
    setName("");
    setLink("");
    setImageUrl("");
    setDescription("");
  }

  function startEdit(bot: BotRow) {
    setEditingId(bot.id);
    setName(bot.name);
    setLink(bot.link);
    setImageUrl(bot.image_url || "");
    setDescription(bot.description || "");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const isEditing = editingId !== null;
      const res = await fetch("/api/admin/bots", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isEditing ? { id: editingId } : {}),
          name,
          link,
          image_url: imageUrl,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(`خطأ: ${data.error}`);
        return;
      }

      if (isEditing) {
        setBots((prev) => prev.map((b) => (b.id === editingId ? data.bot : b)));
        resetForm();
        setMessage("تم تعديل البوت بنجاح!");
      } else {
        setBots((prev) => [data.bot, ...prev]);
        resetForm();
        setMessage("تم إضافة البوت بنجاح!");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("متأكد من حذف هاد البوت؟")) return;
    const res = await fetch(`/api/admin/bots?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setBots((prev) => prev.filter((b) => b.id !== id));
      if (editingId === id) resetForm();
      setMessage("تم حذف البوت.");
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
        <h1 className="text-2xl font-black text-white sm:text-3xl">إدارة البوتات</h1>
      </div>

      <form onSubmit={handleSubmit} className="card-surface mb-10 space-y-4 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-white">
            {editingId !== null ? "تعديل البوت" : "إضافة بوت جديد"}
          </h2>
          {editingId !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-lg border border-[#262730] bg-[#0A0A0D] px-3 py-1.5 text-xs font-bold text-[#B3B3BC] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              <span>إلغاء التعديل</span>
            </button>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="اسم البوت"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF1E38]"
          />
          <input
            type="url"
            required
            placeholder="رابط البوت (https://t.me/...)"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            className="rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF1E38]"
            dir="ltr"
          />
        </div>
        <input
          type="url"
          placeholder="رابط صورة البوت (اختياري)"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          className="w-full rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF1E38]"
          dir="ltr"
        />
        <textarea
          rows={2}
          placeholder="وصف قصير للبوت..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF1E38]"
        />
        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-[#FF1E38] px-6 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#FF3B52] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : editingId !== null ? (
              <Save className="h-4 w-4" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>{editingId !== null ? "حفظ التعديلات" : "إضافة البوت"}</span>
          </button>
        </div>
        {message && (
          <div className="rounded-xl border border-[#FF1E38]/40 bg-[#FF1E38]/10 px-4 py-2.5 text-xs font-bold text-[#FF3B52]">
            {message}
          </div>
        )}
      </form>

      <h2 className="mb-4 text-lg font-extrabold text-white">البوتات المضافة ({bots.length})</h2>
      {bots.length === 0 ? (
        <div className="card-surface rounded-2xl p-10 text-center text-sm text-[#B3B3BC]">
          <Bot className="mx-auto mb-2 h-8 w-8 text-[#FF3B52]/70" />
          ما في بوتات إضافية لسا.
        </div>
      ) : (
        <div className="space-y-3">
          {bots.map((bot) => (
            <div
              key={bot.id}
              className="card-surface flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-3">
                {bot.image_url ? (
                  <img
                    src={bot.image_url}
                    alt={bot.name}
                    className="h-11 w-11 shrink-0 rounded-xl border border-[#262730] object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF1E38]/12 text-[#FF3B52]">
                    <Bot className="h-5 w-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="truncate font-extrabold text-white">{bot.name}</h3>
                  <p className="truncate text-xs text-[#B3B3BC]" dir="ltr">{bot.link}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={bot.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-lg border border-[#262730] bg-[#0A0A0D] px-3 py-2 text-xs font-bold text-white hover:border-[#FF1E38]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>فتح</span>
                </a>
                <button
                  type="button"
                  onClick={() => startEdit(bot)}
                  className="flex items-center gap-1.5 rounded-lg border border-[#FF1E38]/40 bg-[#FF1E38]/10 px-3 py-2 text-xs font-bold text-[#FF3B52] hover:bg-[#FF1E38] hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>تعديل</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(bot.id)}
                  className="flex items-center gap-1.5 rounded-lg border border-[#262730] bg-[#0A0A0D] px-3 py-2 text-xs font-bold text-[#B3B3BC] hover:border-[#FF1E38] hover:text-[#FF3B52]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>حذف</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
