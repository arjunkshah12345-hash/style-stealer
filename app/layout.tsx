import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Style Stealer",
  description:
    "Extract a website's visual design system using Firecrawl and export a design.md for AI coding agents."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
