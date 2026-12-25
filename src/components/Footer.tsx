import Link from "next/link";
import { Send, Users, Bot, UserCircle2, Image as ImageIcon } from "lucide-react";
import { BRAND } from "@/lib/brand";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-[#262730] bg-[#0D0E12]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        {/* تعريف الموقع */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src={BRAND.logoPath}
              alt={BRAND.name}
              className="h-12 w-12 rounded-full border-2 border-[#FF1E38] object-cover shadow-[0_0_14px_rgba(255,30,56,0.4)]"
            />
            <div>
              <h3 className="text-lg font-extrabold text-white">{BRAND.shortName}</h3>
              <p className="text-xs font-semibold text-[#B3B3BC]" dir="ltr">
                {BRAND.accentWord}
                <span className="font-black text-[#FF1E38]">{BRAND.accentLetter}</span>
                {BRAND.accentSuffix}
              </p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-[#B3B3BC]">
            منصتك المتكاملة لمتابعة المباريات، البكجات المميزة، وبوتات التحليل والخدمات السريعة على تيليغرام.
          </p>
        </div>

        {/* روابط سريعة */}
        <div>
          <h4 className="mb-4 text-sm font-bold text-white">روابط سريعة</h4>
          <ul className="space-y-2.5 text-sm text-[#B3B3BC]">
            <li>
              <Link href="/" className="transition hover:text-[#FF3B52]">
                الرئيسية
              </Link>
            </li>
            <li>
              <Link href="/matches" className="transition hover:text-[#FF3B52]">
                مباريات اليوم والغد
              </Link>
            </li>
            <li>
              <Link href="/packages" className="transition hover:text-[#FF3B52]">
                البكجات
              </Link>
            </li>
            <li>
              <Link href="/our-packages" className="transition hover:text-[#FF3B52]">
                معرض بكجاتنا
              </Link>
            </li>
            <li>
              <Link href="/bots" className="transition hover:text-[#FF3B52]">
                البوتات
              </Link>
            </li>
            <li>
              <Link href="/about" className="transition hover:text-[#FF3B52]">
                من نحن
              </Link>
            </li>
          </ul>
        </div>

        {/* روابط تيليغرام */}
        <div>
          <h4 className="mb-4 text-sm font-bold text-white">تواصل معنا على تيليغرام</h4>
          <ul className="space-y-2.5 text-sm text-[#B3B3BC]">
            <li>
              <a
                href={BRAND.telegram.channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 transition hover:text-[#FF3B52]"
              >
                <Send className="h-4 w-4 text-[#FF1E38]" />
                <span>القناة الرسمية</span>
              </a>
            </li>
            <li>
              <a
                href={BRAND.telegram.groupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 transition hover:text-[#FF3B52]"
              >
                <Users className="h-4 w-4 text-[#FF1E38]" />
                <span>كروب المناقشة</span>
              </a>
            </li>
            <li>
              <a
                href={BRAND.telegram.personalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 transition hover:text-[#FF3B52]"
              >
                <UserCircle2 className="h-4 w-4 text-[#FF1E38]" />
                <span>الحساب الشخصي ({BRAND.telegram.personalHandle})</span>
              </a>
            </li>
            <li>
              <a
                href={BRAND.telegram.mainBotUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 transition hover:text-[#FF3B52]"
              >
                <Bot className="h-4 w-4 text-[#FF1E38]" />
                <span>البوت الأساسي ({BRAND.telegram.mainBotHandle})</span>
              </a>
            </li>
            <li>
              <a
                href={BRAND.telegram.picBotUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 transition hover:text-[#FF3B52]"
              >
                <ImageIcon className="h-4 w-4 text-[#FF1E38]" />
                <span>بوت تحويل الصور ({BRAND.telegram.picBotHandle})</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#262730]/80 py-5 text-center text-xs text-[#71717A]">
        © 2026 {BRAND.name} — جميع الحقوق محفوظة.
      </div>
    </footer>
  );
}
