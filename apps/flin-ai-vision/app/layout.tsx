import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { SessionProvider } from "@/containers/auth/providers/session-context";
import { MobileViewportControl } from "@/components/utils/mobile-viewport-control";
import { AmplitudeContext } from "@/lib/amplitude/use-amplitude-context";
import { QueryProviders } from "@/lib/react-query/query-provider";
import { Toaster } from "@/components/ui/sonner";
import GoogleAnalytics from "@/lib/analytics/GoogleAnalytics";
import PageTracking from "@/lib/analytics/PageTracking";
import { ModalProviderWrapper } from "@/components/modals/modal-provider-wrapper";

const pretendard = localFont({
  src: "./fonts/PretendardVariable.ttf",
  variable: "--font-pretendard",
});

export const metadata: Metadata = {
  title: "Flin AI",
  description: "Flin AI",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1.0,
  maximumScale: 1.0,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className="light">
      <body className={`${pretendard.variable} antialiased`}>
        <SessionProvider>
          <ThemeProvider>
            <QueryProviders>
              <AmplitudeContext>
                {children}
                <Toaster />
                <ModalProviderWrapper />
                <MobileViewportControl />
                <PageTracking />
              </AmplitudeContext>
            </QueryProviders>
          </ThemeProvider>
        </SessionProvider>
        <GoogleAnalytics />
      </body>
    </html>
  );
}
