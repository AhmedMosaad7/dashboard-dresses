import { NextRequest, NextResponse } from "next/server";
import { ReviewModel } from "@/models";
import { connectDB } from "@/lib/config/database";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { updateReviewSchema } from "@/lib/api/validations/review.validator";

// GET - Get a single review
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, error: { message: "Unauthorized" } },
        { status: 401 }
      );
    }

    await connectDB();
    const { id } = await params;

    const review = await ReviewModel.findById(id)
      .populate("dress", "name photos code")
      .populate("customer", "name phone")
      .populate("rental", "startDate endDate rentPrice")
      .lean();

    if (!review) {
      return NextResponse.json(
        { success: false, error: { message: "Review not found" } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: review,
    });
  } catch (error) {
    console.error("Get review error:", error);
    return NextResponse.json(
      { success: false, error: { message: "Failed to fetch review" } },
      { status: 500 }
    );
  }
}

// PATCH - Update a review (admin can edit and activate)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, error: { message: "Unauthorized" } },
        { status: 401 }
      );
    }

    await connectDB();
    const { id } = await params;

    const body = await request.json();
    
    // Validate input
    const parseResult = updateReviewSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { 
          success: false, 
          error: { 
            message: "Validation failed", 
            details: parseResult.error.issues 
          } 
        },
        { status: 400 }
      );
    }

    const review = await ReviewModel.findByIdAndUpdate(
      id,
      parseResult.data,
      { new: true, runValidators: true }
    )
      .populate("dress", "name photos code")
      .populate("customer", "name phone")
      .lean();

    if (!review) {
      return NextResponse.json(
        { success: false, error: { message: "Review not found" } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: review,
      message: "Review updated successfully",
    });
  } catch (error) {
    console.error("Update review error:", error);
    return NextResponse.json(
      { success: false, error: { message: "Failed to update review" } },
      { status: 500 }
    );
  }
}

// DELETE - Delete a review
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, error: { message: "Unauthorized" } },
        { status: 401 }
      );
    }

    await connectDB();
    const { id } = await params;

    const review = await ReviewModel.findByIdAndDelete(id);

    if (!review) {
      return NextResponse.json(
        { success: false, error: { message: "Review not found" } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Delete review error:", error);
    return NextResponse.json(
      { success: false, error: { message: "Failed to delete review" } },
      { status: 500 }
    );
  }
}

