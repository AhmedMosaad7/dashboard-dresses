import { Metadata } from "next";
import { notFound } from "next/navigation";
import { DressModel } from "@/models";
import DressDetailClient from "./page-client";
import { Currency } from "@/lib/utils";

interface Props {
  params: Promise<{ id: string }>;
}

// Generate dynamic metadata for SEO
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  
  try {
    
    // Find dress by ID or code
    const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    let dress = null;
    
    if (isValidObjectId) {
      dress = await DressModel.findById(id)
        .populate("categories", "name")
        .lean();
    }
    
    if (!dress) {
      const codeNumber = parseInt(id, 10);
      if (!isNaN(codeNumber)) {
        dress = await DressModel.findOne({ code: codeNumber })
          .populate("categories", "name")
          .lean();
      }
    }
    
    if (!dress) {
      return {
        title: "Dress Not Found",
        description: "The dress you are looking for could not be found.",
      };
    }
    
    const dressObj = dress as {
      _id: string;
      code: number;
      name?: string;
      description?: string;
      color: string;
      size: string;
      photos: string[];
      categories?: Array<{ name: string }>;
    };
    
    const categoryNames = dressObj.categories?.map((c) => c.name).join(", ") || "Dress";
    const title = `Dress #${dressObj.code} - ${dressObj.color} ${categoryNames}`;
    const description = dressObj.description || 
      `Beautiful ${dressObj.color} dress in size ${dressObj.size}. Available for rent at Menna Dresses in Cairo, Egypt. ${categoryNames}.`;
    
    return {
      title,
      description,
      openGraph: {
        title: `${title} | Menna Dresses`,
        description,
        type: "website",
        images: dressObj.photos?.length > 0
          ? [
              {
                url: dressObj.photos[0],
                width: 800,
                height: 1200,
                alt: `Dress #${dressObj.code}`,
              },
            ]
          : undefined,
      },
      twitter: {
        card: "summary_large_image",
        title: `${title} | Menna Dresses`,
        description,
        images: dressObj.photos?.length > 0 ? [dressObj.photos[0]] : undefined,
      },
      alternates: {
        canonical: `/shop/${id}`,
      },
    };
  } catch (error) {
    console.error("Error generating metadata:", error);
    return {
      title: "Dress Details",
      description: "View dress details at Menna Dresses",
    };
  }
}

// Generate JSON-LD structured data
async function getDressJsonLd(id: string) {
  try {
    
    const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    let dress = null;
    
    if (isValidObjectId) {
      dress = await DressModel.findById(id)
        .populate("categories", "name")
        .populate("branch", "name address")
        .lean();
    }
    
    if (!dress) {
      const codeNumber = parseInt(id, 10);
      if (!isNaN(codeNumber)) {
        dress = await DressModel.findOne({ code: codeNumber })
          .populate("categories", "name")
          .populate("branch", "name address")
          .lean();
      }
    }
    
    if (!dress) return null;
    
    const dressObj = dress as {
      _id: string;
      code: number;
      name?: string;
      description?: string;
      color: string;
      size: string;
      photos: string[];
      categories?: Array<{ name: string }>;
      branch?: { name: string; address?: string };
      isAvailable: boolean;
    };
    
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mennadresses.com";
    
    return {
      "@context": "https://schema.org",
      "@type": "Product",
      name: `Dress #${dressObj.code}`,
      description: dressObj.description || 
        `Beautiful ${dressObj.color} dress in size ${dressObj.size}. Available for rent.`,
      image: dressObj.photos || [],
      sku: dressObj.code.toString(),
      color: dressObj.color,
      size: dressObj.size,
      category: dressObj.categories?.map((c) => c.name).join(", "),
      url: `${siteUrl}/shop/${dressObj._id}`,
      offers: {
        "@type": "Offer",
        availability: dressObj.isAvailable
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
        priceSpecification: {
          "@type": "PriceSpecification",
          priceCurrency: Currency(),
        },
        seller: {
          "@type": "LocalBusiness",
          name: "Menna Dresses",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Cairo",
            addressRegion: "Wadi Hoff",
            addressCountry: "EG",
          },
          telephone: "+201143418216",
        },
      },
      brand: {
        "@type": "Brand",
        name: "Menna Dresses",
      },
    };
  } catch (error) {
    console.error("Error generating JSON-LD:", error);
    return null;
  }
}

export default async function DressDetailPage({ params }: Props) {
  const { id } = await params;
  
  // Get JSON-LD data
  const jsonLd = await getDressJsonLd(id);
  
  // Check if dress exists
  const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(id);
  let dress = null;
  
  if (isValidObjectId) {
    dress = await DressModel.findById(id).lean();
  }
  
  if (!dress) {
    const codeNumber = parseInt(id, 10);
    if (!isNaN(codeNumber)) {
      dress = await DressModel.findOne({ code: codeNumber }).lean();
    }
  }
  
  if (!dress) {
    notFound();
  }
  
  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <DressDetailClient />
    </>
  );
}
