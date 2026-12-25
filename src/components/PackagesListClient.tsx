"use client";

import { useEffect, useState } from "react";
import {
  Package,
  Copy,
  Check,
  Images,
  X,
  ChevronRight,
  ChevronLeft,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";

type PackageRow = {
  id: number;
  title: string;
  description: string | null;
  odds: string | null;
  price: string | null;
  image_url: string | null;
  image_urls?: string[] | null;
  status?: string | null;
};

type TabKey = "pending" | "won" | "lost";

function getStatus(status?: string | null): TabKey {
  if (status === "won") return "won";
  if (status === "lost") return "lost";
  return "pending";
}

function getImages(pkg: PackageRow): string[] {
  if (pkg.image_urls && pkg.image_urls.length > 0) return pkg.image_urls;
  if (pkg.image_url) return [pkg.image_url];
  return [];
}

export default function PackagesListClient({
  packages,
  initialShowId = null,
}: {
  packages: PackageRow[];
  initialShowId?: number | null;
}) {
  const [activeTab, setActiveTab] = useState<TabKey>("pending");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [gallery, setGallery] = useState<{
    title: string;
    images: string[];
    index: number;
  } | null>(null);

  useEffect(() => {
    if (!initialShowId) return;
    const target = packages.find((p) => p.id === initialShowId);
    if (!target) return;
    setActiveTab(getStatus(target.status));
    const imgs = getImages(target);
    if (imgs.length > 0) {
      setGallery({ title: target.title, images: imgs, index: 0 });
    }
  }, [initialShowId, packages]);

  const pendingCount = packages.filter((p) => getStatus(p.status) === "pending").length;
  const wonCount = packages.filter((p) => getStatus(p.status) === "won").length;
  const lostCount = packages.filter((p) => getStatus(p.status) === "lost").length;

  const filtered = packages.filter((p) => getStatus(p.status) === activeTab);

  async function handleCopy(id: number, code: string) {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const el = document.createElement("textarea");
      el.value = code;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
  }

  const tabs: { key: TabKey; label: string; count: number; icon: any; activeClass: string }[] = [
    {
      key: "pending",
      label: "قيد الانتظار",
      count: pendingCount,
      icon: Clock,
      activeClass: "bg-amber-500/20 text-amber-400 border-amber-500/50",
    },
    {
      key: "won",
      label: "رابح",
      count: wonCount,
      icon: CheckCircle2,
      activeClass: "bg-emerald-500/20 text-emerald-400 border-emerald-500/50",
    },
    {
      key: "lost",
      label: "خاسر",
      count: lostCount,
      icon: XCircle,
      activeClass: "bg-[#FF1E38]/20 text-[#FF3B52] border-[#FF1E38]/50",
    },
  ];

  return (
    <>
      {/* أقسام البكجات */}
      <div className="mb-8 flex flex-wrap gap-2.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-extrabold transition ${
                isActive
                  ? tab.activeClass
                  : "border-[#262730] bg-[#16171E] text-[#B3B3BC] hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              <span className="rounded-md bg-black/30 px-2 py-0.5 text-xs">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="card-surface rounded-2xl p-12 text-center">
          <Package className="mx-auto mb-3 h-10 w-10 text-[#FF3B52]/70" />
          <p className="text-sm font-bold text-[#B3B3BC]">
            لا توجد بكجات في قسم{" "}
            {activeTab === "pending"
              ? "قيد الانتظار"
              : activeTab === "won"
                ? "رابح"
                : "خاسر"}{" "}
            حالياً.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((pkg) => {
            const images = getImages(pkg);
            const isCopied = copiedId === pkg.id;
            const st = getStatus(pkg.status);

            return (
              <div
                key={pkg.id}
                className="card-surface flex flex-col rounded-2xl p-5 transition-all hover:-translate-y-1"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF1E38]/12 text-[#FF3B52]">
                      <Package className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold text-white">{pkg.title}</h2>
                      <span
                        className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          st === "won"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : st === "lost"
                              ? "bg-[#FF1E38]/15 text-[#FF3B52]"
                              : "bg-amber-500/15 text-amber-400"
                        }`}
                      >
                        {st === "won"
                          ? "رابح"
                          : st === "lost"
                            ? "خاسر"
                            : "قيد الانتظار"}
                      </span>
                    </div>
                  </div>
                  {pkg.odds && (
                    <span className="shrink-0 rounded-lg border border-[#FF1E38]/40 bg-[#FF1E38]/15 px-2.5 py-1 text-xs font-black text-[#FF3B52]">
                      الريت: {pkg.odds}
                    </span>
                  )}
                </div>

                {pkg.description && (
                  <p className="mt-3 flex-1 whitespace-pre-line text-sm leading-relaxed text-[#B3B3BC]">
                    {pkg.description}
                  </p>
                )}

                {pkg.price && (
                  <button
                    type="button"
                    onClick={() => handleCopy(pkg.id, pkg.price!)}
                    className="mt-4 flex w-full items-center justify-between gap-2 rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-3 text-sm transition hover:border-[#FF1E38]/60"
                    title="اضغط لنسخ الكود"
                  >
                    <span className="text-xs font-bold text-[#B3B3BC]">الكود:</span>
                    <span className="font-mono text-sm font-extrabold text-white" dir="ltr">
                      {pkg.price}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#FF1E38]/15 px-2.5 py-1 text-[11px] font-bold text-[#FF3B52]">
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>نسخ</span>
                        </>
                      )}
                    </span>
                  </button>
                )}

                {images.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setGallery({ title: pkg.title, images, index: 0 })}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF1E38] px-4 py-2.5 text-sm font-bold text-white shadow-[0_0_16px_rgba(255,30,56,0.3)] transition hover:bg-[#FF3B52]"
                  >
                    <Images className="h-4 w-4" />
                    <span>عرض صور البكج ({images.length})</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {gallery && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setGallery(null)}
        >
          <div
            className="relative w-full max-w-3xl rounded-2xl border border-[#262730] bg-[#111216] p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-white">{gallery.title}</h3>
                <p className="text-xs text-[#B3B3BC]">
                  صورة {gallery.index + 1} من {gallery.images.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGallery(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#262730] bg-[#0A0A0D] text-white hover:border-[#FF1E38]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative overflow-hidden rounded-xl bg-[#0A0A0D]">
              <img
                src={gallery.images[gallery.index]}
                alt={`${gallery.title} - ${gallery.index + 1}`}
                className="mx-auto max-h-[70vh] w-auto object-contain"
              />

              {gallery.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setGallery((g) =>
                        g
                          ? {
                              ...g,
                              index: (g.index - 1 + g.images.length) % g.images.length,
                            }
                          : null
                      )
                    }
                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 text-white hover:bg-[#FF1E38]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setGallery((g) =>
                        g
                          ? {
                              ...g,
                              index: (g.index + 1) % g.images.length,
                            }
                          : null
                      )
                    }
                    className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 text-white hover:bg-[#FF1E38]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
