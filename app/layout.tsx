import type { Metadata } from "next";
import { Quicksand, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const quicksand = Quicksand({
  subsets: ["latin"],
  variable: "--font-quicksand",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://mennasdresses.vercel.app"),
  title: {
    default: "Menna Dresses - Elegant Dress Rentals",
    template: "%s | Menna Dresses",
  },
  description: "Elegant dress rentals for your special occasions in Cairo, Egypt. Browse our stunning collection of evening gowns, cocktail dresses, and more.",
  keywords: ["dress rental", "evening gowns", "cocktail dresses", "Cairo", "Egypt", "فساتين للإيجار"],
  authors: [{ name: "Menna Dresses" }],
  creator: "Menna Dresses",
  robots: {
    index: true,
    follow: true,
  },
};

// Business structured data for rich results
const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": process.env.NEXT_PUBLIC_SITE_URL || "https://mennasdresses.vercel.app",
  name: "Menna Dresses",
  description: "Elegant dress rentals for your special occasions in Cairo, Egypt.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://mennasdresses.vercel.app",
  telephone: "+201143418216",
  email: "info@mennadresses.com",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Wadi Hoff",
    addressLocality: "Cairo",
    addressCountry: "EG",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 29.9792,
    longitude: 31.1342,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Saturday", "Sunday"],
      opens: "10:00",
      closes: "22:00",
    },
  ],
  priceRange: "$$",
  image: [
    `${process.env.NEXT_PUBLIC_SITE_URL || "https://mennasdresses.vercel.app"}/og-image.jpg`,
  ],
  sameAs: [
    "https://www.instagram.com/mennadresses_musaad",
    "https://www.facebook.com/groups/248373470226068",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd) }}
        />
      </head>
      <body className={`${quicksand.variable} ${playfair.variable} font-sans`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
