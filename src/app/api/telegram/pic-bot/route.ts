import { NextResponse } from "next/server";
import { put } from "@vercel/blob";

async function sendReply(token: string, chatId: number | string, text: string) {
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
    }),
  });
}

export async function POST(request: Request) {
  const token = process.env.TELEGRAM_PIC_BOT_TOKEN;
  if (!token) {
    return NextResponse.json({ ok: false, error: "Missing TELEGRAM_PIC_BOT_TOKEN" }, { status: 500 });
  }

  try {
    const update = await request.json();
    const message = update.message;
    const chatId = message?.chat?.id;
    if (!chatId) return NextResponse.json({ ok: true });

    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
    if (adminChatId && String(chatId) !== String(adminChatId)) {
      await sendReply(token, chatId, "⛔ هذا البوت مخصص للإدارة فقط.");
      return NextResponse.json({ ok: true });
    }

    const photos = message.photo;
    if (!Array.isArray(photos) || photos.length === 0) {
      await sendReply(
        token,
        chatId,
        "📸 أرسل أي صورة وسأحولها لك فوراً إلى رابط مباشر جاهز للموقع."
      );
      return NextResponse.json({ ok: true });
    }

    const largest = photos[photos.length - 1];
    const fileInfoRes = await fetch(
      `https://api.telegram.org/bot${token}/getFile?file_id=${largest.file_id}`
    );
    const fileInfo = await fileInfoRes.json();
    const filePath = fileInfo?.result?.file_path;
    if (!filePath) {
      await sendReply(token, chatId, "⚠️ تعذّر قراءة ملف الصورة من تيليغرام.");
      return NextResponse.json({ ok: true });
    }

    const imageRes = await fetch(`https://api.telegram.org/file/bot${token}/${filePath}`);
    const imageBuffer = Buffer.from(await imageRes.arrayBuffer());

    const ext = filePath.split(".").pop() || "jpg";
    const filename = `packages/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const blob = await put(filename, imageBuffer, {
      access: "public",
      contentType: imageRes.headers.get("content-type") || "image/jpeg",
    });

    await sendReply(
      token,
      chatId,
      `✅ <b>تم رفع الصورة بنجاح!</b>\nاضغط على الرابط لنسخه:\n<code>${blob.url}</code>`
    );

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
