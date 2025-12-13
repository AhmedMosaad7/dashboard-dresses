import { NextRequest, NextResponse } from "next/server";
import { DressModel } from "@/models";
import { connectDB } from "@/lib/config/database";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    const dress = await DressModel.findById(id)
      .populate("categories", "name")
      .populate("branch", "name")
      .populate("relatedDresses", "name photos")
      .select("-costPrice") // Exclude cost price
      .lean();

    if (!dress) {
      return NextResponse.json(
        { success: false, error: { message: "Dress not found" } },
        { status: 404 }
      );
    }

    // Filter related dresses to only show available ones
    if (dress.relatedDresses && Array.isArray(dress.relatedDresses)) {
      const availableRelated = await DressModel.find({
        _id: { $in: dress.relatedDresses.map((r: { _id: string }) => r._id) },
        isAvailable: true,
      })
        .select("name photos")
        .lean();
      dress.relatedDresses = availableRelated;
    }

    return NextResponse.json({
      success: true,
      data: dress,
    });
  } catch (error) {
    console.error("Public dress detail error:", error);
    return NextResponse.json(
      { success: false, error: { message: "Failed to fetch dress" } },
      { status: 500 }
    );
  }
}

