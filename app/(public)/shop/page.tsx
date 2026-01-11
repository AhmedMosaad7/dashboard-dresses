import { Metadata } from "next";
import { Suspense } from "react";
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

// Loading fallback component
function ShopPageLoading() {
  return (
    <div className="min-h-screen">
      <section className="relative bg-gradient-to-br from-primary/5 via-secondary/10 to-muted/20 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/50 backdrop-blur-sm rounded-full text-sm text-primary mb-6">
            <span>Loading...</span>
          </div>
          <h1 className="text-4xl lg:text-6xl font-bold text-foreground mb-6">
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Elegant Dresses
            </span>
            <br />
            for Every Occasion
          </h1>
        </div>
      </section>
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[3/4] bg-muted rounded-2xl" />
                <div className="mt-4 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function ShopPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Suspense fallback={<ShopPageLoading />}>
        <ShopPageClient />
      </Suspense>
    </>
  );
}
