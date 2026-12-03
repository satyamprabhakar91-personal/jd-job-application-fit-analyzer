import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "STAR Story & JD Fit Analyzer",
  description:
    "Map your product experience to a role, find missing evidence, and prepare stronger STAR stories.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}