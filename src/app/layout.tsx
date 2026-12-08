import type { Metadata } from "next";
import { Inter, Noto_Serif_SC } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const notoSerifSC = Noto_Serif_SC({
  variable: "--font-noto-serif-sc",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "奖学金志 · ScholarScroll — Greater China Scholarship Tracker",
  description:
    "Minimalist Xin Zhongshi scholarship tracker and automated scraper for universities in Mainland China, Hong Kong, and Taiwan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${notoSerifSC.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F7F5F0] text-[#1C1B19] selection:bg-[#B83B2A]/15 selection:text-[#B83B2A]">
        {children}
      </body>
    </html>
  );
}
