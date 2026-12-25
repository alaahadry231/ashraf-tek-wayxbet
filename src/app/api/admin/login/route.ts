import { NextResponse } from "next/server";
import { createAdminSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const username = String(body.username ?? "").trim();
    const password = String(body.password ?? "");

    const expectedUser = process.env.ADMIN_USERNAME || "admin";
    const expectedPass = process.env.ADMIN_PASSWORD;

    if (!expectedPass) {
      return NextResponse.json(
        { error: "ADMIN_PASSWORD غير مضبوط في ملف .env.local" },
        { status: 500 }
      );
    }

    if (username !== expectedUser || password !== expectedPass) {
      return NextResponse.json(
        { error: "اسم المستخدم أو كلمة المرور غير صحيحة" },
        { status: 401 }
      );
    }

    await createAdminSession(username);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "تعذّر تسجيل الدخول" }, { status: 400 });
  }
}
