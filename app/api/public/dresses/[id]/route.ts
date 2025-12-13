import { NextRequest, NextResponse } from "next/server";
import { DressModel } from "@/models";
import { connectDB } from "@/lib/config/database";

/**
 * Find dress by ID or code
 * Supports both MongoDB ObjectId and numeric dress code
 */
async function findDressByIdOrCode(idOrCode: string) {
  // Check if it's a valid MongoDB ObjectId
  const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(idOrCode);
  
  let dress = null;
  
  if (isValidObjectId) {
    // Try to find by ID first
    dress = await DressModel.findById(idOrCode)
      .populate("categories", "name")
      .populate("branch", "name")
      .populate("relatedDresses", "name photos")
      .select("-costPrice")
      .lean();
  }
  
  // If not found by ID, try to find by code
  if (!dress) {
    const codeNumber = parseInt(idOrCode, 10);
    if (!isNaN(codeNumber)) {
      dress = await DressModel.findOne({ code: codeNumber })
        .populate("categories", "name")
        .populate("branch", "name")
        .populate("relatedDresses", "name photos")
        .select("-costPrice")
        .lean();
    }
  }
  
  return dress;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    const dress = await findDressByIdOrCode(id);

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
          .select("code name photos")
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

