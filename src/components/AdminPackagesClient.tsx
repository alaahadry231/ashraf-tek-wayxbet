"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Send,
  Loader2,
  ArrowRight,
  Package,
  ImagePlus,
  X,
  Clock,
  CheckCircle2,
  XCircle,
  Pencil,
  Save,
} from "lucide-react";

type PackageRow = {
  id: number;
  title: string;
  description: string | null;
  odds: string | null;
  price: string | null;
  image_url: string | null;
  image_urls?: string[] | null;
  status: string;
  telegram_message_id?: number | null;
  is_active: boolean;
  created_at: string;
};

function getNormalizedStatus(status?: string): "pending" | "won" | "lost" {
  if (status === "won") return "won";
  if (status === "lost") return "lost";
  return "pending";
}

export default function AdminPackagesClient({
  initialPackages,
}: {
  initialPackages: PackageRow[];
}) {
  const [packages, setPackages] = useState<PackageRow[]>(initialPackages);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [rate, setRate] = useState("");
  const [code, setCode] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([""]);
  const [description, setDescription] = useState("");
  const [sendToChannel, setSendToChannel] = useState(false);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  function updateImageUrl(index: number, value: string) {
    setImageUrls((prev) => prev.map((item, i) => (i === index ? value : item)));
  }

  function addImageField() {
    setImageUrls((prev) => [...prev, ""]);
  }

  function removeImageField(index: number) {
    setImageUrls((prev) =>
      prev.length === 1 ? [""] : prev.filter((_, i) => i !== index)
    );
  }

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setRate("");
    setCode("");
    setImageUrls([""]);
    setDescription("");
  }

  function startEdit(pkg: PackageRow) {
    const existingImages =
      pkg.image_urls && pkg.image_urls.length > 0
        ? pkg.image_urls
        : pkg.image_url
          ? [pkg.image_url]
          : [""];

    setEditingId(pkg.id);
    setTitle(pkg.title);
    setRate(pkg.odds || "");
    setCode(pkg.price || "");
    setImageUrls(existingImages);
    setDescription(pkg.description || "");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const cleanedUrls = imageUrls.map((u) => u.trim()).filter(Boolean);
    const isEditing = editingId !== null;

    try {
      const res = await fetch("/api/admin/packages", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isEditing
            ? {
                id: editingId,
                title,
                odds: rate,
                price: code,
                image_urls: cleanedUrls,
                description,
              }
            : {
                title,
                odds: rate,
                price: code,
                image_urls: cleanedUrls,
                description,
                sendToChannel,
              }
        ),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessage(`خطأ: ${data.error || "تعذّر الحفظ"}`);
        return;
      }

      if (isEditing) {
        setPackages((prev) =>
          prev.map((p) => (p.id === editingId ? data.pkg : p))
        );
        resetForm();
        if (data.telegram?.edited) {
          setMessage("تم تعديل البكج بالموقع وبالقناة تلقائياً!");
        } else {
          setMessage(
            `تم تعديل البكج بالموقع. (تيليغرام: ${data.telegram?.reason || "لم يتعدّل"})`
          );
        }
      } else {
        setPackages((prev) => [
          {
            ...data.pkg,
            telegram_message_id: data.telegram?.messageId ?? null,
          },
          ...prev,
        ]);
        resetForm();

        if (sendToChannel && data.telegram) {
          setMessage(
            data.telegram.sent
              ? "تم حفظ البكج وإرساله للقناة بحالة (قيد الانتظار)!"
              : `تم حفظ البكج، لكن تعذّر الإرسال للقناة: ${data.telegram.reason}`
          );
        } else {
          setMessage("تم حفظ البكج بنجاح بحالة (قيد الانتظار)!");
        }
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleSendExisting(id: number) {
    setMessage("جاري الإرسال للقناة...");
    const res = await fetch("/api/admin/packages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "send", id }),
    });
    const data = await res.json();
    if (data.telegram?.sent) {
      setPackages((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, telegram_message_id: data.telegram.messageId } : p
        )
      );
      setMessage("تم إرسال البكج للقناة وربطه للتحديث التلقائي!");
    } else {
      setMessage(`تعذّر الإرسال: ${data.telegram?.reason || "تحقق من إعدادات البوت"}`);
    }
  }

  async function handleStatusChange(id: number, status: "pending" | "won" | "lost") {
    setUpdatingId(id);
    setMessage("");
    try {
      const res = await fetch("/api/admin/packages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(`خطأ: ${data.error || "تعذّر تحديث الحالة"}`);
        return;
      }

      setPackages((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));

      if (data.telegram?.edited) {
        setMessage("تم تحديث حالة البكج بالموقع وبالقناة تلقائياً!");
      } else {
        setMessage(
          `تم تحديث الحالة بالموقع. (تيليغرام: ${data.telegram?.reason || "لم يتعدّل"})`
        );
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("متأكد إنك بدك تحذف هاد البكج؟")) return;
    const res = await fetch(`/api/admin/packages?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setPackages((prev) => prev.filter((p) => p.id !== id));
      if (editingId === id) resetForm();
      setMessage("تم حذف البكج.");
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <Link
            href="/admin"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#FF3B52] hover:underline"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>العودة للوحة التحكم</span>
          </Link>
          <h1 className="text-2xl font-black text-white sm:text-3xl">إدارة البكجات</h1>
        </div>
      </div>

      {/* فورم إضافة / تعديل بكج */}
      <form onSubmit={handleSubmit} className="card-surface mb-10 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-white">
            {editingId !== null ? "تعديل البكج" : "إضافة بكج جديد"}
          </h2>
          {editingId !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-lg border border-[#262730] bg-[#0A0A0D] px-3 py-1.5 text-xs font-bold text-[#B3B3BC] transition hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              <span>إلغاء التعديل</span>
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <input
            type="text"
            required
            placeholder="عنوان البكج (مثال: بكج السهرة VIP)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF1E38]"
          />
          <input
            type="text"
            placeholder="الريت (مثال: 4.50)"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF1E38]"
          />
          <input
            type="text"
            placeholder="الكود (ينتسخ بضغطة وحدة للمستخدم)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF1E38]"
          />
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[#B3B3BC]">صور البكج</label>
            <button
              type="button"
              onClick={addImageField}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF1E38]/40 bg-[#FF1E38]/10 px-3 py-1.5 text-xs font-bold text-[#FF3B52] transition hover:bg-[#FF1E38] hover:text-white"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              <span>إضافة صورة أخرى</span>
            </button>
          </div>

          {imageUrls.map((url, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="url"
                placeholder={`رابط الصورة رقم ${idx + 1} (اختياري)`}
                value={url}
                onChange={(e) => updateImageUrl(idx, e.target.value)}
                className="flex-1 rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF1E38]"
                dir="ltr"
              />
              {imageUrls.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeImageField(idx)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#262730] bg-[#0A0A0D] text-[#B3B3BC] transition hover:border-[#FF1E38]/60 hover:text-[#FF3B52]"
                  title="حذف الرابط"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        <textarea
          rows={3}
          placeholder="وصف البكج أو تفاصيل المباريات..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF1E38]"
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          {editingId === null ? (
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#B3B3BC]">
              <input
                type="checkbox"
                checked={sendToChannel}
                onChange={(e) => setSendToChannel(e.target.checked)}
                className="h-4 w-4 accent-[#FF1E38]"
              />
              <span>إرسال البكج فوراً لقناة تيليغرام</span>
            </label>
          ) : (
            <p className="text-xs font-semibold text-[#B3B3BC]">
              سيتم تحديث الرسالة تلقائياً في قناة تيليغرام إذا كانت مرتبطة.
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-[#FF1E38] px-6 py-2.5 text-sm font-extrabold text-white shadow-[0_0_18px_rgba(255,30,56,0.35)] transition hover:bg-[#FF3B52] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : editingId !== null ? (
              <Save className="h-4 w-4" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>{editingId !== null ? "حفظ التعديلات" : "حفظ البكج"}</span>
          </button>
        </div>

        {message && (
          <div className="rounded-xl border border-[#FF1E38]/40 bg-[#FF1E38]/10 px-4 py-2.5 text-xs font-bold text-[#FF3B52]">
            {message}
          </div>
        )}
      </form>

      {/* قائمة البكجات الحالية */}
      <h2 className="mb-4 text-lg font-extrabold text-white">
        البكجات الحالية ({packages.length})
      </h2>

      {packages.length === 0 ? (
        <div className="card-surface rounded-2xl p-10 text-center text-[#B3B3BC]">
          <Package className="mx-auto mb-2 h-8 w-8 text-[#FF3B52]/70" />
          <p className="text-sm">ما في بكجات مضافة لسا.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {packages.map((pkg) => {
            const st = getNormalizedStatus(pkg.status);
            const count =
              pkg.image_urls && pkg.image_urls.length > 0
                ? pkg.image_urls.length
                : pkg.image_url
                  ? 1
                  : 0;
            const isBusy = updatingId === pkg.id;

            return (
              <div
                key={pkg.id}
                className="card-surface flex flex-col gap-4 rounded-2xl p-4"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FF1E38]/10 text-[#FF3B52]">
                      <Package className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-white">{pkg.title}</h3>
                      <p className="text-xs text-[#B3B3BC]">
                        {pkg.odds ? `الريت: ${pkg.odds} • ` : ""}
                        {pkg.price ? `الكود: ${pkg.price} • ` : ""}
                        {count > 0 ? `${count} صور` : "بدون صور"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(pkg)}
                      className="flex items-center gap-1.5 rounded-lg border border-[#FF1E38]/40 bg-[#FF1E38]/10 px-3 py-2 text-xs font-bold text-[#FF3B52] transition hover:bg-[#FF1E38] hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>تعديل</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendExisting(pkg.id)}
                      className="flex items-center gap-1.5 rounded-lg border border-[#FF1E38]/40 bg-[#FF1E38]/15 px-3 py-2 text-xs font-bold text-[#FF3B52] transition hover:bg-[#FF1E38] hover:text-white"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>إرسال للقناة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(pkg.id)}
                      className="flex items-center gap-1.5 rounded-lg border border-[#262730] bg-[#0A0A0D] px-3 py-2 text-xs font-bold text-[#B3B3BC] transition hover:border-[#FF1E38]/60 hover:text-[#FF3B52]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>حذف</span>
                    </button>
                  </div>
                </div>

                {/* أزرار تغيير الحالة */}
                <div className="flex flex-wrap items-center gap-2 border-t border-[#262730] pt-3">
                  <span className="ml-1 text-xs font-bold text-[#B3B3BC]">الحالة:</span>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleStatusChange(pkg.id, "pending")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      st === "pending"
                        ? "bg-amber-500/20 text-amber-400 border border-amber-500/50"
                        : "bg-[#0A0A0D] text-[#B3B3BC] border border-[#262730] hover:text-white"
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    <span>قيد الانتظار</span>
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleStatusChange(pkg.id, "won")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      st === "won"
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/50"
                        : "bg-[#0A0A0D] text-[#B3B3BC] border border-[#262730] hover:text-white"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>رابح</span>
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleStatusChange(pkg.id, "lost")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      st === "lost"
                        ? "bg-[#FF1E38]/20 text-[#FF3B52] border border-[#FF1E38]/50"
                        : "bg-[#0A0A0D] text-[#B3B3BC] border border-[#262730] hover:text-white"
                    }`}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    <span>خاسر</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
