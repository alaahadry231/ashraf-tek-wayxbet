"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Send, ShieldCheck } from "lucide-react";
import { BRAND } from "@/lib/brand";
import NotificationsBell from "@/components/NotificationsBell";
import InstallAppButton from "@/components/InstallAppButton";

const NAV_LINKS = [
  { href: "/", label: "الرئيسية" },
  { href: "/matches", label: "المباريات" },
  { href: "/packages", label: "البكجات" },
  { href: "/our-packages", label: "بكجاتنا" },
  { href: "/bots", label: "البوتات" },
  { href: "/about", label: "من نحن" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#262730]/80 bg-[#0A0A0D]/90 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 group" onClick={() => setOpen(false)}>
          <div className="relative h-11 w-11 overflow-hidden rounded-full border-2 border-[#FF1E38] shadow-[0_0_16px_rgba(255,30,56,0.45)] transition-transform group-hover:scale-105">
            <img
              src={BRAND.logoPath}
              alt={BRAND.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-base font-extrabold tracking-wide text-white sm:text-lg">
              {BRAND.shortName}
            </span>
            <span className="text-xs font-semibold text-[#B3B3BC]" dir="ltr">
              {BRAND.accentWord}
              <span className="text-[#FF1E38] neon-text font-black">
                {BRAND.accentLetter}
              </span>
              {BRAND.accentSuffix}
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-[#FF1E38]/15 text-[#FF3B52] border border-[#FF1E38]/40 shadow-[0_0_12px_rgba(255,30,56,0.2)]"
                    : "text-[#B3B3BC] hover:bg-[#16171E] hover:text-white border border-transparent"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <NotificationsBell />
          <InstallAppButton className="h-10 rounded-lg border border-[#FF1E38]/50 bg-[#FF1E38]/15 px-3 text-xs text-[#FF3B52] shadow-none hover:bg-[#FF1E38]/25 hover:text-white" />
          <Link
            href="/admin"
            title="لوحة الإدارة"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#262730] bg-[#16171E] text-[#B3B3BC] transition hover:border-[#FF1E38]/50 hover:text-white"
          >
            <ShieldCheck className="h-4.5 w-4.5" />
          </Link>
          <a
            href={BRAND.telegram.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg bg-[#FF1E38] px-4 py-2 text-sm font-bold text-white shadow-[0_0_18px_rgba(255,30,56,0.35)] transition hover:bg-[#FF3B52]"
          >
            <Send className="h-4 w-4" />
            <span>القناة</span>
          </a>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <NotificationsBell />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#262730] bg-[#16171E] text-white"
            aria-label="فتح القائمة"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[#262730] bg-[#111216] px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? "bg-[#FF1E38]/15 text-[#FF3B52] border border-[#FF1E38]/40"
                      : "text-[#B3B3BC] hover:bg-[#16171E] hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="mt-2 flex flex-col gap-2 border-t border-[#262730] pt-3">
              <InstallAppButton className="w-full rounded-lg py-2.5 text-sm" />
              <div className="flex gap-2">
                <a
                  href={BRAND.telegram.channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#FF1E38] px-4 py-2.5 text-sm font-bold text-white"
                >
                  <Send className="h-4 w-4" />
                  <span>انضم للقناة</span>
                </a>
                <Link
                  href="/admin"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center rounded-lg border border-[#262730] bg-[#16171E] px-4 py-2.5 text-sm font-semibold text-[#B3B3BC]"
                >
                  <ShieldCheck className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
