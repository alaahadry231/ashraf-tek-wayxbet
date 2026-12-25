"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export default function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
    let deviceId = localStorage.getItem("ashraf_device_id");
    if (!deviceId) {
      deviceId = "d_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem("ashraf_device_id", deviceId);
    }

    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        deviceType: isMobile ? "mobile" : "desktop",
        source: "web",
        deviceId,
      }),
    }).catch(() => {});
  }, [pathname]);

  return null;
}
