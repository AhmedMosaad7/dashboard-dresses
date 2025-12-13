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
      // Extract IDs from relatedDresses (could be objects or strings)
      const relatedIds = dress.relatedDresses.map((r: unknown) => {
        if (typeof r === 'object' && r !== null && '_id' in r) {
          return (r as { _id: unknown })._id?.toString();
        }
        return r?.toString();
      }).filter(Boolean) as string[];
      
      if (relatedIds.length > 0) {
        const availableRelated = await DressModel.find({
          _id: { $in: relatedIds },
          isAvailable: true,
        })
          .select("name photos")
          .lean();
        (dress as { relatedDresses: unknown }).relatedDresses = availableRelated;
      } else {
        (dress as { relatedDresses: unknown[] }).relatedDresses = [];
      }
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

