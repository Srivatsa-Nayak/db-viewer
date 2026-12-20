import type { Metadata } from "next";
import { Inter, Geist_Mono, Archivo } from "next/font/google";
import { themeBootstrapScript } from "@/services/theme";
import { ServerWakeNotice } from "@/components/ui/ServerWakeNotice";
import { SITE_URL } from "@/services/site";
import "./globals.css";

/** The UI typeface, and its monospace counterpart. Geist Mono is used only for genuinely
 *  monospace content — table and column names, SQL, the Monaco editor — where character
 *  alignment matters. It is a neutral grotesque like Inter, so the two sit together without
 *  the tall, quirky letterforms of JetBrains Mono pulling focus. */
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

/** The landing page's headline face, and nothing else. Archivo is a grotesque with a width axis,
 *  set expanded (`.font-heading` in globals.css) so a headline reads as a title block on a
 *  drawing sheet and is unmistakably not the UI face beside it. The editor never uses it: there
 *  every word is a label, and labels stay in Inter. */
const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  axes: ["wdth"],
  display: "swap",
});

/** Origin of the API, used only to warm the connection. */
const apiOrigin = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080').origin;
  } catch {
    return null;
  }
})();

const title = "SQL Visualizer — see your database, not just your SQL";
const description =
  "Import a .csv or .sql file and get a live entity-relationship diagram you can edit. "
  + "Start from a template, share a read-only link, and export SQL or a PNG.";

export const metadata: Metadata = {
  // Absolute URLs for the preview image and canonical link; a link card needs a full URL.
  metadataBase: new URL(SITE_URL),
  title,
  description,
  // The image itself comes from app/opengraph-image.tsx, which Next attaches automatically.
  openGraph: {
    type: "website",
    siteName: "SQL Visualizer",
    title,
    description,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    /* suppressHydrationWarning: the script below writes data-theme onto this element
       before React hydrates, so the client markup legitimately differs from the server's. */
    <html lang="en" className={`${inter.variable} ${geistMono.variable} ${archivo.variable}`} suppressHydrationWarning>
      <head>
        {/* Blocking, and first: the theme has to be on the element before anything paints,
            or a dark-mode user gets a white flash on every page load. */}
        <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
        {/* The catalogue is fetched on first paint and the API is a separate origin in
            production, so warming the connection removes a round trip from that request. */}
        {apiOrigin && (
          <>
            <link rel="preconnect" href={apiOrigin} crossOrigin="" />
            <link rel="dns-prefetch" href={apiOrigin} />
          </>
        )}
      </head>
      <body>
        {children}
        <ServerWakeNotice />
      </body>
    </html>
  );
}
