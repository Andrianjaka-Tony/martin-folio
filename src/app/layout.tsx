import type { Metadata } from "next";
import "./globals.css";
import { SidebarProvider } from "@/providers/sidebar.provider";
import { LoadingProvider, PageGate } from "@/providers/loading.provider";
import { Navbar } from "@/components/layout/navbar";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Sidebar } from "@/components/layout/sidebar/sidebar";
import { ViewTransitions } from "next-view-transitions";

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
    <ViewTransitions>
      <html lang="en" className={`h-full antialiased`}>
        <body className="min-h-full flex flex-col">
          <LoadingProvider>
            <SidebarProvider>
              <Navbar />
              <BottomNav />
              <Sidebar />
              <PageGate>{children}</PageGate>
            </SidebarProvider>
          </LoadingProvider>
        </body>
      </html>
    </ViewTransitions>
  );
}
