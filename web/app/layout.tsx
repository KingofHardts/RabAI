import type { Metadata, Viewport } from "next";
import "./globals.css";
import { dafFontVariables } from "./daf-fonts";

export const metadata: Metadata = {
  title: "RabbAI",
  description: "An AI Torah teacher that answers from the Orthodox mesorah and opens the sources with you, and someone to talk with about anything.",
  robots: { index: false, follow: false },
  // On a phone, "Add to Home Screen" opens RabbAI like an app, full screen, with its own icon.
  appleWebApp: { capable: true, title: "RabbAI", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // On Android the keyboard makes the page shorter, so the question box stays right above it.
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F2E9" },
    { media: "(prefers-color-scheme: dark)", color: "#16140F" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={dafFontVariables} suppressHydrationWarning>
      <head>
        {/* The light or dark mode chosen in Settings, set before the page paints so it never flashes. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("rabai_theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
        {/* Fetched with the access cookie, so the private app's lock stays as it is. */}
        <link rel="manifest" href="/rabbai.webmanifest" crossOrigin="use-credentials" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@400;500;700&family=Noto+Rashi+Hebrew:wght@400;600&family=IBM+Plex+Sans:wght@400;500;600&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
