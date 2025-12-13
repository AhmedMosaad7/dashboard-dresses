import { NextRequest, NextResponse } from "next/server";
import { ReviewModel } from "@/models";
import { connectDB } from "@/lib/config/database";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// GET - Get all reviews (admin)
export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, error: { message: "Unauthorized" } },
        { status: 401 }
      );
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const status = searchParams.get("status"); // "active", "pending", "all"
    const dressId = searchParams.get("dressId");

    const skip = (page - 1) * limit;

    // Build filter
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: any = {};
    
    if (status === "active") {
      filter.isActive = true;
    } else if (status === "pending") {
      filter.isActive = false;
    }
    
    if (dressId) {
      filter.dress = dressId;
    }

    const [reviews, total] = await Promise.all([
      ReviewModel.find(filter)
        .populate("dress", "name photos code")
        .populate("customer", "name phone")
        .populate("rental", "startDate endDate")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ReviewModel.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      data: reviews,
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
    console.error("Get reviews error:", error);
    return NextResponse.json(
      { success: false, error: { message: "Failed to fetch reviews" } },
      { status: 500 }
    );
  }
}

