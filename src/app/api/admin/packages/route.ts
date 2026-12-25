import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { sql } from "@/lib/db";

function normalizeUrls(input: unknown, fallback?: string | null): string[] {
  const arr = Array.isArray(input)
    ? input.map((u) => String(u ?? "").trim()).filter(Boolean)
    : [];
  if (arr.length > 0) return arr;
  if (fallback && fallback.trim()) return [fallback.trim()];
  return [];
}

async function sendPackageToTelegram(
  pkg: {
    id: number;
    title: string;
    description?: string | null;
    odds?: string | null;
    price?: string | null;
    image_url?: string | null;
    image_urls?: string[] | null;
  },
  requestUrl: string
) {
  const token = process.env.TELEGRAM_CHANNEL_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHANNEL_ID;
  if (!token || !chatId) {
    return { sent: false, reason: "توكن بوت القناة أو معرف القناة ناقص في .env.local" };
  }

  const lines = [`🔥 <b>${pkg.title}</b>`];
  if (pkg.odds) lines.push(`🎯 <b>الريت:</b> ${pkg.odds}`);
  if (pkg.price) lines.push(`🔑 <b>الكود:</b> <code>${pkg.price}</code>`);
  if (pkg.description) lines.push(`\n${pkg.description}`);
  lines.push(`\n📢 @Ashraf_Tek_WayXbet`);
  const text = lines.join("\n");

  const images = normalizeUrls(pkg.image_urls, pkg.image_url);
  const siteBase = (
    process.env.NEXT_PUBLIC_SITE_URL || new URL(requestUrl).origin
  ).replace(/\/$/, "");
  const isHttps = siteBase.startsWith("https://");

  const payload: Record<string, unknown> = {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
  };

  // إذا في صور للبكج، نضيف زر أحمر بيحوّل المستخدم لصور البكج عالموقع
  if (images.length > 0 && isHttps) {
    payload.reply_markup = {
      inline_keyboard: [
        [
          {
            text: `🔴 عرض صور البكج (${images.length})`,
            url: `${siteBase}/packages?show=${pkg.id}`,
            style: "danger",
          },
        ],
      ],
    };
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { sent: false, reason: err.description || "فشل الإرسال لتيليغرام" };
  }

  if (images.length > 0 && !isHttps) {
    return {
      sent: true,
      note: "تم الإرسال بدون زر الصور لأن رابط الموقع محلي (localhost) — بيظهر الزر تلقائياً بعد الرفع على Vercel.",
    };
  }
  return { sent: true };
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const rows = await sql`
    SELECT id, title, description, odds, price, image_url, image_urls, status, is_active, created_at
    FROM packages
    ORDER BY created_at DESC
  `;
  return NextResponse.json({ packages: rows });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const body = await request.json();

    if (body.action === "send" && body.id) {
      const [pkg] = await sql`SELECT * FROM packages WHERE id = ${Number(body.id)}`;
      if (!pkg) {
        return NextResponse.json({ error: "البكج غير موجود" }, { status: 404 });
      }
      const tg = await sendPackageToTelegram(pkg as any, request.url);
      return NextResponse.json({ ok: tg.sent, telegram: tg });
    }

    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim() || null;
    const odds = String(body.odds ?? "").trim() || null; // الريت
    const price = String(body.price ?? "").trim() || null; // الكود
    const imageUrls = normalizeUrls(body.image_urls, body.image_url);
    const firstImage = imageUrls[0] ?? null;
    const sendToChannel = Boolean(body.sendToChannel);

    if (!title) {
      return NextResponse.json({ error: "عنوان البكج مطلوب" }, { status: 400 });
    }

    const [created] = await sql`
      INSERT INTO packages (title, description, odds, price, image_url, image_urls)
      VALUES (${title}, ${description}, ${odds}, ${price}, ${firstImage}, ${imageUrls})
      RETURNING *
    `;

    let telegram = null;
    if (sendToChannel) {
      telegram = await sendPackageToTelegram(created as any, request.url);
    }

    return NextResponse.json({ ok: true, pkg: created, telegram });
  } catch {
    return NextResponse.json({ error: "تعذّر حفظ البكج" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "معرّف غير صالح" }, { status: 400 });
  }

  await sql`DELETE FROM packages WHERE id = ${id}`;
  return NextResponse.json({ ok: true });
}
