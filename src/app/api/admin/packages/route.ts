import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { sql } from "@/lib/db";

type PackageStatus = "pending" | "won" | "lost";

function normalizeStatus(status?: string | null): PackageStatus {
  if (status === "won") return "won";
  if (status === "lost") return "lost";
  return "pending";
}

function statusLabel(status: PackageStatus): string {
  if (status === "won") return "✅ <b>الحالة: رابح</b>";
  if (status === "lost") return "❌ <b>الحالة: خاسر</b>";
  return "⏳ <b>الحالة: قيد الانتظار</b>";
}

function normalizeUrls(input: unknown, fallback?: string | null): string[] {
  const arr = Array.isArray(input)
    ? input.map((u) => String(u ?? "").trim()).filter(Boolean)
    : [];
  if (arr.length > 0) return arr;
  if (fallback && String(fallback).trim()) return [String(fallback).trim()];
  return [];
}

function buildTelegramPayload(pkg: {
  id: number;
  title: string;
  description?: string | null;
  odds?: string | null;
  price?: string | null;
  image_url?: string | null;
  image_urls?: string[] | null;
  status?: string | null;
}) {
  const st = normalizeStatus(pkg.status);
  const lines = [`🔥 <b>${pkg.title}</b>`, statusLabel(st)];
  if (pkg.odds) lines.push(`🎯 <b>الريت:</b> ${pkg.odds}`);
  if (pkg.price) lines.push(`🔑 <b>الكود:</b> <code>${pkg.price}</code>`);
  if (pkg.description) lines.push(`\n${pkg.description}`);
  lines.push(`\n📢 @Ashraf_Tek_WayXbet`);
  const text = lines.join("\n");

  const images = normalizeUrls(pkg.image_urls, pkg.image_url);
  const rawSite = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://ashraf-tek-wayxbet.vercel.app"
  )
    .trim()
    .replace(/\/$/, "");
  const siteBase = rawSite.startsWith("https://")
    ? rawSite
    : "https://ashraf-tek-wayxbet.vercel.app";

  const payload: Record<string, unknown> = {
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
  };

  if (images.length > 0) {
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

  return payload;
}

async function sendPackageToTelegram(pkg: any) {
  const token = process.env.TELEGRAM_CHANNEL_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHANNEL_ID;
  if (!token || !chatId) {
    return { sent: false, reason: "توكن بوت القناة أو معرف القناة ناقص" };
  }

  const payload = {
    chat_id: chatId,
    ...buildTelegramPayload(pkg),
  };

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok) {
    return { sent: false, reason: data?.description || "فشل الإرسال لتيليغرام" };
  }

  const messageId = data?.result?.message_id ?? null;
  if (messageId) {
    await sql`
      UPDATE packages
      SET telegram_message_id = ${Number(messageId)}
      WHERE id = ${Number(pkg.id)}
    `;
  }

  return { sent: true, messageId };
}

async function editPackageInTelegram(pkg: any) {
  const token = process.env.TELEGRAM_CHANNEL_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHANNEL_ID;
  const messageId = pkg.telegram_message_id;
  if (!token || !chatId || !messageId) {
    return { edited: false, reason: "البكج مو مرتبط برسالة قناة قديمة" };
  }

  const payload = {
    chat_id: chatId,
    message_id: Number(messageId),
    ...buildTelegramPayload(pkg),
  };

  const res = await fetch(`https://api.telegram.org/bot${token}/editMessageText`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok) {
    const desc = String(data?.description || "");
    if (desc.toLowerCase().includes("message is not modified")) {
      return { edited: true };
    }
    return { edited: false, reason: desc || "فشل تعديل رسالة القناة" };
  }
  return { edited: true };
}

async function deletePackageFromTelegram(messageId?: number | string | null) {
  const token = process.env.TELEGRAM_CHANNEL_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHANNEL_ID;
  if (!token || !chatId || !messageId) {
    return { deleted: false };
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/deleteMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      message_id: Number(messageId),
    }),
  });

  const data = await res.json().catch(() => ({}));
  return { deleted: Boolean(res.ok && data?.ok) };
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const rows = await sql`
    SELECT id, title, description, odds, price, image_url, image_urls, status, telegram_message_id, is_active, created_at
    FROM packages
    ORDER BY created_at DESC
  `;
  return NextResponse.json({ packages: rows });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  try {
    const body = await request.json();

    if (body.action === "send" && body.id) {
      const [pkg] = await sql`SELECT * FROM packages WHERE id = ${Number(body.id)}`;
      if (!pkg) return NextResponse.json({ error: "البكج غير موجود" }, { status: 404 });
      const tg = await sendPackageToTelegram(pkg);
      return NextResponse.json({ ok: tg.sent, telegram: tg });
    }

    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim() || null;
    const odds = String(body.odds ?? "").trim() || null;
    const price = String(body.price ?? "").trim() || null;
    const imageUrls = normalizeUrls(body.image_urls, body.image_url);
    const firstImage = imageUrls[0] ?? null;
    const sendToChannel = Boolean(body.sendToChannel);

    if (!title) {
      return NextResponse.json({ error: "عنوان البكج مطلوب" }, { status: 400 });
    }

    const [created] = await sql`
      INSERT INTO packages (title, description, odds, price, image_url, image_urls, status)
      VALUES (${title}, ${description}, ${odds}, ${price}, ${firstImage}, ${imageUrls}, 'pending')
      RETURNING *
    `;

    let telegram = null;
    if (sendToChannel) {
      telegram = await sendPackageToTelegram(created);
    }

    return NextResponse.json({ ok: true, pkg: created, telegram });
  } catch {
    return NextResponse.json({ error: "تعذّر حفظ البكج" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  try {
    const body = await request.json();
    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "معرّف غير صالح" }, { status: 400 });
    }

    // تعديل تفاصيل البكج الكاملة
    if (body.title !== undefined) {
      const title = String(body.title ?? "").trim();
      const description = String(body.description ?? "").trim() || null;
      const odds = String(body.odds ?? "").trim() || null;
      const price = String(body.price ?? "").trim() || null;
      const imageUrls = normalizeUrls(body.image_urls, body.image_url);
      const firstImage = imageUrls[0] ?? null;

      if (!title) {
        return NextResponse.json({ error: "عنوان البكج مطلوب" }, { status: 400 });
      }

      const [updated] = await sql`
        UPDATE packages
        SET title = ${title},
            description = ${description},
            odds = ${odds},
            price = ${price},
            image_url = ${firstImage},
            image_urls = ${imageUrls}
        WHERE id = ${id}
        RETURNING *
      `;
      if (!updated) {
        return NextResponse.json({ error: "البكج غير موجود" }, { status: 404 });
      }

      const telegram = await editPackageInTelegram(updated);
      return NextResponse.json({ ok: true, pkg: updated, telegram });
    }

    // تعديل الحالة فقط
    const status = normalizeStatus(body.status);
    const [updated] = await sql`
      UPDATE packages
      SET status = ${status}
      WHERE id = ${id}
      RETURNING *
    `;
    if (!updated) {
      return NextResponse.json({ error: "البكج غير موجود" }, { status: 404 });
    }

    const telegram = await editPackageInTelegram(updated);
    return NextResponse.json({ ok: true, pkg: updated, telegram });
  } catch {
    return NextResponse.json({ error: "تعذّر تحديث البكج" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "معرّف غير صالح" }, { status: 400 });

  const [existing] = await sql`
    SELECT telegram_message_id FROM packages WHERE id = ${id}
  `;
  const telegram = await deletePackageFromTelegram(existing?.telegram_message_id);

  await sql`DELETE FROM packages WHERE id = ${id}`;
  return NextResponse.json({ ok: true, telegramDeleted: telegram.deleted });
}
