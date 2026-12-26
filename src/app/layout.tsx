import type { Metadata, Viewport } from "next";
import { HOME_TEXT, HOME_TITLE, NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: HOME_TITLE, template: `%s | ${NAME}` },
  description: HOME_TEXT,
  applicationName: NAME,
  creator: "CodeLove",
  publisher: "CodeLove",
  formatDetection: { email: false, address: false, telephone: false },
};
export const viewport: Viewport = { themeColor: "#ffc629" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
