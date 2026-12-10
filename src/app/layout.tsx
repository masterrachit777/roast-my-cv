import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://roastmycv.in";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "RoastMyCV.in — Indian AI Resume Roaster & ATS Fixer",
    template: "%s | RoastMyCV.in",
  },
  description:
    "Drop your PDF resume for a brutal Indian recruiter roast, viral 9:16 IG story verdict card, and ₹29 1-page ATS rewrite.",
  keywords: [
    "resume roaster India",
    "ATS resume checker India",
    "BTech resume review",
    "RoastMyCV",
    "ATS resume rewrite",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "RoastMyCV.in",
    title: "RoastMyCV.in — Find out why HR ghosted your resume",
    description:
      "Brutal Indian AI recruiter roast + viral 9:16 verdict card + ₹29 1-page ATS PDF rewrite.",
  },
  twitter: {
    card: "summary_large_image",
    title: "RoastMyCV.in — Indian AI Resume Roaster & ATS Fixer",
    description:
      "Drop your PDF resume for a brutal Indian recruiter roast and ₹29 1-page ATS rewrite.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FFFDF5] text-[#0D0D0D] selection:bg-[#C6FF00] selection:text-[#0D0D0D]">
        {children}
      </body>
    </html>
  );
}
