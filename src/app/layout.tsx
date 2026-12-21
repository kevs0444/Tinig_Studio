import type { Metadata } from "next";
import "@fontsource/bricolage-grotesque/500.css";
import "@fontsource/bricolage-grotesque/600.css";
import "@fontsource/bricolage-grotesque/700.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";

const THEME_INIT_SCRIPT = `(() => {
  try {
    const saved = localStorage.getItem("tinig_studio_theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = saved === "dark" || (!saved && prefersDark);
    document.documentElement.classList.toggle("dark", isDark);
  } catch {}
})();`;

export const metadata: Metadata = {
  title: "Tinig Studio — System Shapers & Pixel Cortex",
  description:
    "Multi-brand production studio powering System Shapers (Filipino TTS & 3D Stickman scripting) and Pixel Cortex (zero-voiceover English 16-bit pixel-art science workspace).",
  openGraph: {
    title: "Tinig Studio — System Shapers & Pixel Cortex",
    description:
      "Multi-brand production studio powering System Shapers (Filipino TTS & 3D Stickman scripting) and Pixel Cortex (zero-voiceover English 16-bit pixel-art science workspace).",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="bg-[#F7F6F2] text-[#171715] dark:bg-[#111110] dark:text-[#F5F4EF] antialiased selection:bg-[#D94826]/20 selection:text-[#171715] dark:selection:bg-[#E85D3B]/30 dark:selection:text-[#F5F4EF]">
        {children}
      </body>
    </html>
  );
}
