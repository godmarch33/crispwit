import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Crispwit — Five minutes. One sharp win.", template: "%s · Crispwit" },
  description: "A daily 5-minute thinking challenge on money, odds, data and AI. Solve it yourself, keep your streak.",
  applicationName: "Crispwit",
  metadataBase: new URL("https://crispwit.com"),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F9F9" },
    { media: "(prefers-color-scheme: dark)", color: "#0C1416" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-bg text-ink font-sans">{children}</body>
    </html>
  );
}
