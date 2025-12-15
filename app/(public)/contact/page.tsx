import { Metadata } from "next";
import ContactPageClient from "./page-client";

export const metadata: Metadata = {
  title: "Contact Us & Branch Locations",
  description:
    "Find Menna Dresses branch locations in Cairo, Egypt. Visit us to explore our stunning dress collection or contact us via phone or WhatsApp for inquiries.",
  openGraph: {
    title: "Contact Us | Menna Dresses",
    description:
      "Find our branch locations in Cairo, Egypt. Visit us to explore our stunning dress collection.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Contact Us | Menna Dresses",
    description:
      "Find our branch locations in Cairo, Egypt. Visit us to explore our stunning dress collection.",
  },
  alternates: {
    canonical: "/contact",
  },
};

// Contact page structured data
const contactJsonLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Menna Dresses Contact",
  description: "Contact Menna Dresses for dress rental inquiries",
  url: `${process.env.NEXT_PUBLIC_SITE_URL || "https://mennadresses.com"}/contact`,
  mainEntity: {
    "@type": "LocalBusiness",
    name: "Menna Dresses",
    telephone: "+201143418216",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Wadi Hoff",
      addressLocality: "Cairo",
      addressCountry: "EG",
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Saturday", "Sunday"],
      opens: "10:00",
      closes: "22:00",
    },
  },
};

export default function ContactPage() {
  return (
    <>
      {/* <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactJsonLd) }}
      /> */}
      <ContactPageClient />
    </>
  );
}
