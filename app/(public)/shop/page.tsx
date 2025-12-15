import { Metadata } from "next";
import ShopPageClient from "./page-client";

export const metadata: Metadata = {
  title: "Shop Our Collection",
  description:
    "Browse our stunning collection of elegant dresses for rent. From evening gowns to cocktail dresses, find the perfect outfit for your special occasion in Cairo, Egypt.",
  openGraph: {
    title: "Shop Dress Collection | Menna Dresses",
    description:
      "Browse our stunning collection of elegant dresses for rent. From evening gowns to cocktail dresses, find the perfect outfit for your special occasion.",
    type: "website",
    images: [
      {
        url: "/og-shop.jpg",
        width: 1200,
        height: 630,
        alt: "Menna Dresses Collection",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shop Dress Collection | Menna Dresses",
    description:
      "Browse our stunning collection of elegant dresses for rent.",
    images: ["/og-shop.jpg"],
  },
  alternates: {
    canonical: "/shop",
  },
};

// JSON-LD structured data for the shop page
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Menna Dresses Collection",
  description:
    "Browse our stunning collection of elegant dresses for rent in Cairo, Egypt.",
  url: process.env.NEXT_PUBLIC_SITE_URL + "/shop",
  mainEntity: {
    "@type": "ItemList",
    itemListElement: [],
    numberOfItems: 0,
  },
  provider: {
    "@type": "LocalBusiness",
    name: "Menna Dresses",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Cairo",
      addressRegion: "Wadi Hoff",
      addressCountry: "EG",
    },
    telephone: "+201143418216",
    priceRange: "$$",
  },
};

export default function ShopPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ShopPageClient />
    </>
  );
}
