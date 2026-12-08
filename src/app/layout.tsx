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

export const metadata: Metadata = {
  title: "Tinig Studio — Filipino Text-to-Voice",
  description:
    "Personal Filipino text-to-speech narration studio with copy-paste scripting, beat breakdown, waveform playback, and MP3/WAV/SRT export.",
  openGraph: {
    title: "Tinig Studio — Filipino Text-to-Voice",
    description:
      "Personal Filipino text-to-speech narration studio with copy-paste scripting, beat breakdown, waveform playback, and MP3/WAV/SRT export.",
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
    <html lang="en">
      <body className="bg-[#F7F6F2] text-[#171715] antialiased selection:bg-[#D94826]/15 selection:text-[#171715]">
        {children}
      </body>
    </html>
  );
}
