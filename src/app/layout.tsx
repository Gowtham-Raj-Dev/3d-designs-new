import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Manrope } from "next/font/google";
import Script from "next/script";
import { Footer, Header } from "@/components/Chrome";
import LiveCards from "@/components/LiveCards";
import { AUTHOR, BRAND, file, GA_ID, GOOGLE_VERIFICATION, HOME_TEXT, HOME_TITLE, NAME, SITE_URL } from "@/lib/site";
import { ADMAVEN_SCRIPT } from "@/lib/admaven";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--f-display", display: "swap" });
const body = Manrope({ subsets: ["latin"], variable: "--f-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: HOME_TITLE, template: `%s | ${NAME}` },
  description: HOME_TEXT,
  applicationName: NAME,
  authors: [{ name: AUTHOR.name, url: AUTHOR.url }],
  creator: AUTHOR.name,
  publisher: BRAND.name,
  category: "3D models",
  formatDetection: { email: false, address: false, telephone: false },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  icons: {
    icon: [{ url: file("favicon.ico"), sizes: "16x16 32x32 48x48" }, { url: file("icon.svg"), type: "image/svg+xml" }, { url: file("icons/icon-192.png"), sizes: "192x192", type: "image/png" }],
    apple: [{ url: file("icons/apple-icon.png"), sizes: "180x180", type: "image/png" }],
  },
  ...(GOOGLE_VERIFICATION ? { verification: { google: GOOGLE_VERIFICATION } } : {}),
};
export const viewport: Viewport = { themeColor: "#0b0c10", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      {ADMAVEN_SCRIPT && <head><script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: ADMAVEN_SCRIPT }} /></head>}
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <LiveCards />
        {/* CodeLove's own visit counter and network switches (admin.codelove.in) */}
        <Script src="https://admin.codelove.in/t.js" strategy="afterInteractive" />
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}</Script>
          </>
        )}
      </body>
    </html>
  );
}
