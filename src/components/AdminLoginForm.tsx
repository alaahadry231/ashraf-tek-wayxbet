"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Loader2, LogIn } from "lucide-react";
import { BRAND } from "@/lib/brand";

export default function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "بيانات الدخول غير صحيحة");
        return;
      }

      router.refresh();
    } catch {
      setError("حدث خطأ بالاتصال، حاول مرة تانية");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center justify-center px-4 py-12">
      <div className="card-surface neon-border w-full rounded-3xl p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF1E38]/15 text-[#FF3B52] shadow-[0_0_20px_rgba(255,30,56,0.3)]">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-black text-white">لوحة الإدارة</h1>
          <p className="mt-1 text-sm text-[#B3B3BC]">{BRAND.name}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#B3B3BC]">
              اسم المستخدم
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-3 text-sm text-white outline-none transition focus:border-[#FF1E38]"
              dir="ltr"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#B3B3BC]">
              كلمة المرور
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-3 text-sm text-white outline-none transition focus:border-[#FF1E38]"
              dir="ltr"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-[#FF1E38]/40 bg-[#FF1E38]/10 px-4 py-2.5 text-center text-xs font-bold text-[#FF3B52]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF1E38] px-4 py-3 text-sm font-extrabold text-white shadow-[0_0_20px_rgba(255,30,56,0.35)] transition hover:bg-[#FF3B52] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            <span>{loading ? "جاري التحقق..." : "تسجيل الدخول"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
