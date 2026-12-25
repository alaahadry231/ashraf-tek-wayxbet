import {
  Send,
  Users,
  Bot,
  Image as ImageIcon,
  UserCircle2,
  Shield,
  Zap,
  Target,
} from "lucide-react";
import { BRAND } from "@/lib/brand";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="card-surface rounded-3xl p-8 text-center sm:p-12">
        <div className="mx-auto mb-6 h-28 w-28 overflow-hidden rounded-full border-[3px] border-[#FF1E38] shadow-[0_0_28px_rgba(255,30,56,0.5)]">
          <img
            src={BRAND.logoPath}
            alt={BRAND.name}
            className="h-full w-full object-cover"
          />
        </div>
        <h1 className="text-3xl font-black text-white sm:text-4xl">
          من نحن — {BRAND.shortName}
        </h1>
        <p className="mt-2 text-lg font-bold text-[#B3B3BC]" dir="ltr">
          {BRAND.accentWord}
          <span className="font-black text-[#FF1E38] neon-text">
            {BRAND.accentLetter}
          </span>
          {BRAND.accentSuffix}
        </p>
        <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-[#B3B3BC] sm:text-base">
          منصة <strong className="text-white">{BRAND.name}</strong> هي وجهتك المتكاملة لمتابعة المباريات اليومية، البكجات المنتقاة بعناية، ومعرض نتائج بكجاتنا، بالإضافة لبوتات تيليغرام مخصصة لخدمة المتابعين بسرعة وموثوقية.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="card-surface rounded-2xl p-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF1E38]/15 text-[#FF3B52]">
            <Target className="h-6 w-6" />
          </div>
          <h3 className="font-extrabold text-white">بكجات مدروسة</h3>
          <p className="mt-1.5 text-sm text-[#B3B3BC]">
            اختيارات يومية واضحة ومنظمة لتتابع كل جديد بسهولة.
          </p>
        </div>
        <div className="card-surface rounded-2xl p-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF1E38]/15 text-[#FF3B52]">
            <Zap className="h-6 w-6" />
          </div>
          <h3 className="font-extrabold text-white">سرعة وتحديث مستمر</h3>
          <p className="mt-1.5 text-sm text-[#B3B3BC]">
            تنبيهات ومباريات وبكجات محدّثة مباشرة عبر الموقع وتيليغرام.
          </p>
        </div>
        <div className="card-surface rounded-2xl p-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF1E38]/15 text-[#FF3B52]">
            <Shield className="h-6 w-6" />
          </div>
          <h3 className="font-extrabold text-white">شفافية وموثوقية</h3>
          <p className="mt-1.5 text-sm text-[#B3B3BC]">
            نتائجنا معروضة بصفحة بكجاتنا مع تفاعل حقيقي من المتابعين.
          </p>
        </div>
      </div>

      <div className="mt-10 card-surface rounded-2xl p-6 sm:p-8">
        <h2 className="mb-5 text-xl font-extrabold text-white">روابطنا الرسمية</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <a
            href={BRAND.telegram.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl border border-[#262730] bg-[#0A0A0D] p-4 transition hover:border-[#FF1E38]/50"
          >
            <Send className="h-5 w-5 text-[#FF1E38]" />
            <div>
              <p className="text-sm font-bold text-white">قناة تيليغرام</p>
              <p className="text-xs text-[#B3B3BC]" dir="ltr">@Ashraf_Tek_WayXbet</p>
            </div>
          </a>
          <a
            href={BRAND.telegram.groupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl border border-[#262730] bg-[#0A0A0D] p-4 transition hover:border-[#FF1E38]/50"
          >
            <Users className="h-5 w-5 text-[#FF1E38]" />
            <div>
              <p className="text-sm font-bold text-white">كروب تيليغرام</p>
              <p className="text-xs text-[#B3B3BC]" dir="ltr">@Ashraf_Tek_WayXbet1</p>
            </div>
          </a>
          <a
            href={BRAND.telegram.mainBotUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl border border-[#262730] bg-[#0A0A0D] p-4 transition hover:border-[#FF1E38]/50"
          >
            <Bot className="h-5 w-5 text-[#FF1E38]" />
            <div>
              <p className="text-sm font-bold text-white">البوت الأساسي للبكجات</p>
              <p className="text-xs text-[#B3B3BC]" dir="ltr">{BRAND.telegram.mainBotHandle}</p>
            </div>
          </a>
          <a
            href={BRAND.telegram.picBotUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl border border-[#262730] bg-[#0A0A0D] p-4 transition hover:border-[#FF1E38]/50"
          >
            <ImageIcon className="h-5 w-5 text-[#FF1E38]" />
            <div>
              <p className="text-sm font-bold text-white">بوت تحويل الصور لرابط</p>
              <p className="text-xs text-[#B3B3BC]" dir="ltr">{BRAND.telegram.picBotHandle}</p>
            </div>
          </a>
          <a
            href={BRAND.telegram.personalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl border border-[#262730] bg-[#0A0A0D] p-4 transition hover:border-[#FF1E38]/50 sm:col-span-2"
          >
            <UserCircle2 className="h-5 w-5 text-[#FF1E38]" />
            <div>
              <p className="text-sm font-bold text-white">الحساب الشخصي للتواصل المباشر</p>
              <p className="text-xs text-[#B3B3BC]" dir="ltr">{BRAND.telegram.personalHandle}</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
