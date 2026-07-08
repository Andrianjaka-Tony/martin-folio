import type { Metadata } from "next";
import "./globals.css";
import { SidebarProvider } from "@/providers/sidebar.provider";
import { VideoNavProvider } from "@/providers/video-nav.provider";
import { PhotoNavProvider } from "@/providers/photo-nav.provider";
import { LoadingProvider, PageGate } from "@/providers/loading.provider";
import { Navbar } from "@/components/layout/navbar";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Sidebar } from "@/components/layout/sidebar/sidebar";
import { ContentTransition } from "@/components/layout/content-transition";
import { NoImageDrag } from "@/components/shared/no-image-drag";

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
      <body className="min-h-full flex flex-col">
        <NoImageDrag />
        <LoadingProvider>
          <VideoNavProvider>
            <PhotoNavProvider>
              <SidebarProvider>
                <Navbar />
                <BottomNav />
                <Sidebar />
                <PageGate>
                  <ContentTransition>{children}</ContentTransition>
                </PageGate>
              </SidebarProvider>
            </PhotoNavProvider>
          </VideoNavProvider>
        </LoadingProvider>
      </body>
    </html>
  );
}
