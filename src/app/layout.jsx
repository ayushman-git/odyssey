import "./globals.css";
import { Inter } from "next/font/google";
import CustomThemeProvider from "@/lib/CustomThemeProvider";
import GoogleAnalytics from "@/lib/GoogleAnalyticsProvider";
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Analytics } from '@vercel/analytics/next';
import JsonLd from "@/components/JsonLd";
import {
  AUTHOR_NAME,
  SITE_DESCRIPTION,
  SITE_TITLE,
  SITE_URL,
  X_HANDLE,
  absoluteUrl,
  personSchema,
  websiteSchema,
} from "@/data/site";

const inter = Inter({
  subsets: ["latin"], 
  weight: ["400", "500", "600", "700"],
  style: ["normal"], // Optional: include italic if needed
});

// No canonical here: child pages inherit it, and any page without its own would
// tell search engines it is a copy of the home page.
export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${AUTHOR_NAME}`,
  },
  description: SITE_DESCRIPTION,
  authors: [{ name: AUTHOR_NAME, url: absoluteUrl("/") }],
  creator: AUTHOR_NAME,
  publisher: AUTHOR_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: AUTHOR_NAME,
    images: [
      {
        url: '/cover.jpg',
        width: 1004,
        height: 1004,
        alt: AUTHOR_NAME,
      },
    ],
  },
  twitter: {
    card: 'summary',
    creator: X_HANDLE,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['/cover.jpg'],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      style={{ scrollBehavior: "smooth" }}
    >
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon-16x16.png"
        />
        <link rel="manifest" href="/site.webmanifest" />
        <link 
          rel="alternate" 
          type="application/rss+xml" 
          title="Ayushman Gupta's Blog RSS Feed" 
          href="/api/rss/"
        />
        <JsonLd graph={[websiteSchema, personSchema]} />
      </head>
      <body className={`${inter.className} bg-white dark:bg-black min-h-screen`}>
        <GoogleAnalytics />
        <Analytics />
        <SpeedInsights />
        <div className="relative z-10">
          <CustomThemeProvider>{children}</CustomThemeProvider>
        </div>
      </body>
    </html>
  );
}
