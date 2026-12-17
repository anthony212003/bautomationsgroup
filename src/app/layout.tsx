import { CookieConsent } from "@/components/CookieConsent";
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const viewport: Viewport = {
  themeColor: "#0B1120",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://bautomationsgroup.com"),
  title: "B Automations Group | Intelligent Workflows. Effortless Scale.",
  description:
    "Custom AI agents, CRM pipelines, and enterprise workflow automations engineered to eliminate repetitive busywork and accelerate operational growth.",
  openGraph: {
    title: "B Automations Group | Intelligent Workflows. Effortless Scale.",
    description:
      "Custom AI agents, CRM pipelines, and enterprise workflow automations engineered to eliminate repetitive busywork and accelerate operational growth.",
    url: "https://bautomationsgroup.com",
    siteName: "B Automations Group",
    images: [{ url: "/og-banner.png", width: 1200, height: 630 }],
    type: "website",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon-512.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#0B1120] text-[#F8FAFC] antialiased selection:bg-[#00E5FF]/20 selection:text-[#00E5FF]">
        {children}
	<CookieConsent />
      </body>
    </html>
  );
}
