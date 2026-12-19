import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Figtree, Hind_Siliguri, JetBrains_Mono, Newsreader, Noto_Serif_Bengali } from "next/font/google";
import "./globals.css";
import "@/styles/tokens.css";
import { StudioCustomizerPill } from "@/components/studio/StudioCustomizerPill";
import { StudioProvider } from "@/components/studio/StudioProvider";
import { AdaptiveMobileDock, ScrollProgressHairline, ToastHost } from "@/components/ui/Primitives";

/* F05 typography: Newsreader + Noto Serif Bengali (headings), Figtree + Hind Siliguri (body), JetBrains Mono (numbers). */
const newsreader = Newsreader({
  subsets: ["latin", "latin-ext"],
  variable: "--font-newsreader",
  display: "swap",
  adjustFontFallback: false,
});
const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["500", "600", "700"],
  variable: "--font-noto-serif-bengali",
  display: "swap",
});
const figtree = Figtree({
  subsets: ["latin", "latin-ext"],
  variable: "--font-figtree",
  display: "swap",
});
const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "অ্যাপেক্স ডেন্টাল ও ইমপ্ল্যান্ট স্টুডিও | Apex Dental & Implant Studio (Sample Showcase)",
  description:
    "Uttara Sector 7 & Dhanmondi, Dhaka. Dental implants, orthodontics and microscopic endodontics with starting rates shown upfront. Sample showcase.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/* Applies the saved palette, mode and language before first paint to avoid a flash. */
const BOOT_SCRIPT = `(function(){try{var s=JSON.parse(localStorage.getItem("apex.studio.v1")||"null");var d=document.documentElement;if(s){if(typeof s.palette==="string")d.setAttribute("data-palette",s.palette);if(s.mode==="dark")d.classList.add("dark");if(s.lang==="en")d.setAttribute("lang","en");}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  const fontVars = [newsreader, notoSerifBengali, figtree, hindSiliguri, jetbrainsMono].map((f) => f.variable).join(" ");
  return (
    <html lang="bn" data-palette="clinical-porcelain" suppressHydrationWarning className={fontVars}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body className="font-body antialiased">
        <StudioProvider>
          <ScrollProgressHairline />
          {children}
          <StudioCustomizerPill />
          <AdaptiveMobileDock />
          <ToastHost />
        </StudioProvider>
      </body>
    </html>
  );
}
