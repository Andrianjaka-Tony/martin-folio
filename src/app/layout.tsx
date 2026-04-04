import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Martin Rivet",
  description:
    "Martin Rivet is a french photographer specialized in portrait and fashion photography.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
