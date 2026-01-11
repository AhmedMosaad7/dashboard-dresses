import { MetadataRoute } from "next";
import { connectDB } from "@/lib/config/database";
import { DressModel, CategoryModel } from "@/models";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mennadresses.com";

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/shop`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  try {
    await connectDB();

    // Get all available dresses
    const dresses = await DressModel.find({ isAvailable: true })
      .select("_id code updatedAt")
      .lean();

    const dressPages: MetadataRoute.Sitemap = dresses.map((dress) => ({
      url: `${baseUrl}/shop/${dress._id}`,
      lastModified: dress.updatedAt || new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

    // Get all categories for potential category pages
    const categories = await CategoryModel.find({})
      .select("_id name updatedAt")
      .lean();

    const categoryPages: MetadataRoute.Sitemap = categories.map((category) => ({
      url: `${baseUrl}/shop?categoryId=${category._id}`,
      lastModified: category.updatedAt || new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));

    return [...staticPages, ...dressPages, ...categoryPages];
  } catch (error) {
    console.error("Error generating sitemap:", error);
    // Return static pages only if database connection fails
    return staticPages;
  }
}

