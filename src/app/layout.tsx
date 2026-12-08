import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "奖学金志 · ScholarScroll — Greater China Scholarship Tracker",
  description:
    "Minimalist Xin Zhongshi scholarship tracker and automated scraper for universities in Mainland China, Hong Kong, and Taiwan.",
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var saved = localStorage.getItem('scholarscroll-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Serif+SC:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col selection:bg-[var(--accent-cinnabar-soft)] selection:text-[var(--accent-cinnabar)]">
        {children}
      </body>
    </html>
  );
}
