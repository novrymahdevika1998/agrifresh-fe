import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AgriFresh - Grain Monitoring Dashboard",
  description: "Real-time grain silo monitoring system for AgriFresh logistics",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-gray-50 min-h-screen">
        {children}
      </body>
    </html>
  );
}
