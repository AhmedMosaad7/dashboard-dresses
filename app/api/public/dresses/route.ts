/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { DressModel } from "@/models";
import { connectDB } from "@/lib/config/database";

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");
    const categoryId = searchParams.get("categoryId");
    const search = searchParams.get("search");

    const skip = (page - 1) * limit;

    // Build filter - only show available dresses
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: any = { isAvailable: true };

    if (categoryId) {
      filter.categories = { $in: [categoryId] };
    }

    if (search) {
      // Build search conditions
      const searchConditions = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { color: { $regex: search, $options: "i" } },
      ];
      
      // Add code search if the search term is numeric
      const searchAsNumber = parseInt(search, 10);
      if (!isNaN(searchAsNumber)) {
        // Use 'any' to satisfy the linter due to mixed structure
        (searchConditions as any[]).push({ code: searchAsNumber });
      }
      
      filter.$or = searchConditions;
    }

    const [dresses, total] = await Promise.all([
      DressModel.find(filter)
        .populate("categories", "name")
        .populate("branch", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select("-costPrice -rentPrice") // Exclude sensitive price fields
        .lean(),
      DressModel.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      data: dresses,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error("Public dresses error:", error);
    return NextResponse.json(
      { success: false, error: { message: "Failed to fetch dresses" } },
      { status: 500 }
    );
  }
}

