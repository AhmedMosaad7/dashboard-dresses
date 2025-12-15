import { Metadata } from "next";
import PublicLayoutClient from "./layout-client";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://mennadresses.com"),
  title: {
    default: "Menna Dresses - Elegant Dress Rentals in Cairo, Egypt",
    template: "%s | Menna Dresses",
  },
  description:
    "Discover our stunning collection of elegant dresses for rent in Cairo, Egypt. From glamorous evening gowns to chic cocktail dresses, find the perfect outfit for your special occasion at Menna Dresses.",
  keywords: [
    "dress rental",
    "evening gowns",
    "cocktail dresses",
    "wedding guest dresses",
    "party dresses",
    "Cairo dress rental",
    "Egypt dress rental",
    "فساتين للإيجار",
    "فساتين سهرة",
    "Menna Dresses",
  ],
  authors: [{ name: "Menna Dresses" }],
  creator: "Menna Dresses",
  publisher: "Menna Dresses",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: "ar_EG",
    url: "/",
    siteName: "Menna Dresses",
    title: "Menna Dresses - Elegant Dress Rentals in Cairo, Egypt",
    description:
      "Discover our stunning collection of elegant dresses for rent. From glamorous evening gowns to chic cocktail dresses, find the perfect outfit for your special occasion.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Menna Dresses - Elegant Dress Rentals",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Menna Dresses - Elegant Dress Rentals",
    description:
      "Discover our stunning collection of elegant dresses for rent in Cairo, Egypt.",
    images: ["/og-image.jpg"],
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
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/en",
      "ar-EG": "/ar",
    },
  },
  category: "fashion",
};

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PublicLayoutClient>{children}</PublicLayoutClient>;
}
