import { siteUrl } from "~/lib/site-url";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@fontsource-variable/manrope";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource/patrick-hand/400.css";
import "@fontsource/architects-daughter/400.css";
import "./globals.css";
import { GlobalProviders } from "~/providers/global";
import { TooltipProvider } from "~/components/ui/tooltip";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from '@vercel/speed-insights/next';

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  display: "swap",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  preload: false,
  variable: "--font-geist-mono",
  display: "swap",
});

const calSans = localFont({
  src: "./fonts/CalSans-SemiBold.woff",
  preload: false,
  variable: "--font-calsans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Riven — Modern Form Builder & Data Collection Platform",
    template: "%s | Riven",
  },

  description:
    "Design and publish custom forms that match your brand. Visual logic branching, 9 bespoke themes, classic or step-by-step modes, and zero generic styling.",

  applicationName: "Riven",

  keywords: [
    "Form Builder",
    "Conversational Forms",
    "Interactive Form Builder",
    "Branching Logic Forms",
    "Embeddable Forms",
    "Webflow Forms",
    "Framer Forms",
    "Design-Centric Forms",
    "Custom Form Studio",
  ],

  authors: [{ name: "Riven Team", url: siteUrl }],
  creator: "Riven",
  publisher: "Riven",

  alternates: {
    canonical: "./",
  },

  openGraph: {
    title: "Riven — Modern Form Builder & Data Collection Platform",
    description:
      "Design and publish custom forms that match your brand. Visual logic branching, 9 bespoke themes, classic or step-by-step modes, and zero generic styling.",
    url: siteUrl,
    siteName: "Riven",
    locale: "en_US",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Riven — Modern Form Builder & Data Collection Platform",
    description:
      "Design and publish custom forms that match your brand. Visual logic branching, 9 bespoke themes, classic or step-by-step modes, and zero generic styling.",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },

  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Riven",
  },

  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#08090C",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} ${calSans.variable} font-sans antialiased bg-background text-foreground`}>
        <GlobalProviders>
          <TooltipProvider>{children}</TooltipProvider>
        </GlobalProviders>
        {process.env.ENABLE_VERCEL_ANALYTICS === "true" && <Analytics />}
        {process.env.VERCEL === "1" && <SpeedInsights />}
      </body>
    </html>
  );
}

