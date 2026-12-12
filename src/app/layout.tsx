import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { ServiceWorker } from "@/components/offline/ServiceWorker";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site";
import tokens from "@/styles/tokens.json";
import "./globals.css";

const grotesk = Schibsted_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Crispwit — Five minutes. One sharp win.", template: "%s · Crispwit" },
  description: SITE_DESCRIPTION,
  applicationName: "Crispwit",
  metadataBase: new URL(SITE_URL),
  // The name under the icon on the iPhone Home Screen; without it iOS takes the page title.
  appleWebApp: { title: "Crispwit" },
};

export const viewport: Viewport = {
  // The browser bar takes the page background of each theme.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: tokens.themes.light.bg },
    { media: "(prefers-color-scheme: dark)", color: tokens.themes.dark.bg },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${grotesk.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-bg text-ink font-sans">
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
