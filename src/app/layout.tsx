import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import VisitTracker from "@/components/VisitTracker";
import PwaRegister from "@/components/PwaRegister";
import { BRAND } from "@/lib/brand";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
});

export const viewport: Viewport = {
  themeColor: "#FF1E38",
};

export const metadata: Metadata = {
  title: `${BRAND.name} | مباريات، بكجات وبوتات`,
  description:
    "منصة Ashraf Tek WayXbet لمتابعة المباريات، البكجات المميزة، وبوتات الخدمات السريعة على تيليغرام.",
  manifest: "/manifest.json",
  icons: {
    icon: "/images/logo.jpg",
    shortcut: "/images/logo.jpg",
    apple: "/images/logo.jpg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: BRAND.shortName,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="flex min-h-screen flex-col font-[family-name:var(--font-cairo)] antialiased">
        <PwaRegister />
        <VisitTracker />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
