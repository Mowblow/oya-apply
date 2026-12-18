import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Nunito } from "next/font/google";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { ThemeWatcher } from "@/components/ThemeWatcher";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible({
  variable: "--font-atkinson",
  weight: ["400", "700"],
  subsets: ["latin"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  weight: ["800"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Oya Apply", template: "%s · Oya Apply" },
  description:
    "Share or paste any scholarship, internship or job you find. Oya Apply keeps the deadline and emails you before it closes.",
  applicationName: "Oya Apply",
  appleWebApp: { capable: true, title: "Oya Apply", statusBarStyle: "default" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fdfffc" },
    { media: "(prefers-color-scheme: dark)", color: "#101823" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${atkinson.variable} ${nunito.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Put "dark" or "light" on <html> before first paint (no flash). "system" = follow the phone. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-bg text-ink">
        {children}
        <ServiceWorkerRegister />
        <ThemeWatcher />
      </body>
    </html>
  );
}
