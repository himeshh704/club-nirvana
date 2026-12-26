import type { Metadata, Viewport } from "next";
import "./globals.css";
import SWRegister from "@/components/swRegister";

export const metadata: Metadata = {
  title: "THE LAST CALL — New Year Night | House of Chaos",
  description: "Official digital entry passes and offline QR gate scanner for THE LAST CALL — New Year Night on 31 Dec 2026 at Club Nirvana, Jodhpur.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "The Last Call"
  }
};

export const viewport: Viewport = {
  themeColor: "#070204",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
      </head>
      <body className="min-h-full flex flex-col antialiased">
        {children}
        <SWRegister />
      </body>
    </html>
  );
}
