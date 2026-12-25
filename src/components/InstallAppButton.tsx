"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Download, Share, X, PlusSquare, MoreVertical } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallAppButton({ className = "" }: { className?: string }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowGuide(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF1E38] px-3.5 py-2 text-xs font-bold text-white shadow-[0_0_18px_rgba(255,30,56,0.35)] transition hover:bg-[#FF3B52] active:scale-95 ${className}`}
      >
        <Download className="h-4 w-4" />
        <span>تثبيت التطبيق</span>
      </button>

      {mounted &&
        showGuide &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setShowGuide(false)}
          >
            <div
              className="relative w-full max-w-sm rounded-2xl border border-[#262730] bg-[#16171E] p-5 text-right text-white shadow-2xl"
              dir="rtl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="absolute left-3 top-3 rounded-lg p-1.5 text-[#B3B3BC] transition hover:bg-[#262730] hover:text-white"
                aria-label="إغلاق"
              >
                <X className="h-4 w-4" />
              </button>

              <h3 className="mb-3 text-base font-bold text-white">تثبيت تطبيق Ashraf Tek WayXbet</h3>

              {isIOS ? (
                <div className="space-y-3 text-sm text-[#B3B3BC]">
                  <p className="flex items-center gap-2">
                    <Share className="h-4 w-4 shrink-0 text-[#FF1E38]" />
                    <span>1. اضغط على زر المشاركة بالأسفل (Safari).</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <PlusSquare className="h-4 w-4 shrink-0 text-[#FF1E38]" />
                    <span>2. اختر «إضافة إلى الشاشة الرئيسية».</span>
                  </p>
                  <p className="text-xs text-[#71717A]">3. اضغط «إضافة» بالأعلى ورح يظهر التطبيق عندك.</p>
                </div>
              ) : (
                <div className="space-y-3 text-sm text-[#B3B3BC]">
                  <p className="flex items-center gap-2">
                    <MoreVertical className="h-4 w-4 shrink-0 text-[#FF1E38]" />
                    <span>1. اضغط على قائمة المتصفح (الثلاث نقاط بالأعلى).</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Download className="h-4 w-4 shrink-0 text-[#FF1E38]" />
                    <span>2. اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</span>
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#262730] py-2 text-sm font-bold text-white transition hover:bg-[#323440]"
              >
                فهمت
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
