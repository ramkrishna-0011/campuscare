import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CampusCare | T.I.T. Bhopal Complaint & Suggestion System",
  description: "CampusCare web-based complaint & suggestion redressal portal built with Next.js, TypeScript, Java 17 Spring Boot, and PostgreSQL.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#1e3a8a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-indigo-600 selection:text-white font-sans">
        {children}
      </body>
    </html>
  );
}
