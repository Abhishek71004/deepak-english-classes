import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Deepak English Classes", template: "%s | Deepak English Classes" },
  description: "Structured English learning, confident communication, and exam preparation.",
  openGraph: { type: "website", locale: "en_IN", siteName: "Deepak English Classes" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en"><body className="min-h-screen flex flex-col">{children}</body></html>;
}
