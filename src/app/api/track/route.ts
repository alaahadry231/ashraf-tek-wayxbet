import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const path = String(body.path ?? "/").slice(0, 200);
    const deviceType = body.deviceType === "mobile" ? "mobile" : "desktop";
    const source = String(body.source ?? "web").slice(0, 40);
    const deviceId = body.deviceId ? String(body.deviceId).slice(0, 80) : null;

    if (path.startsWith("/admin") || path.startsWith("/api")) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    await sql`
      INSERT INTO site_visits (path, device_type, source, device_id)
      VALUES (${path}, ${deviceType}, ${source}, ${deviceId})
    `;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
