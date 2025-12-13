import { NextRequest, NextResponse } from "next/server";
import { ReviewModel, CustomerModel, RentalModel, DressModel } from "@/models";
import { connectDB } from "@/lib/config/database";
import { createReviewSchema } from "@/lib/api/validations/review.validator";

// POST - Submit a new review (public, no auth required)
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    
    // Validate input
    const parseResult = createReviewSchema.safeParse(body);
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

    const { dressId, phone, rating, comment } = parseResult.data;

    // Find customer by phone
    const customer = await CustomerModel.findOne({ phone: phone.trim() });
    if (!customer) {
      return NextResponse.json(
        { 
          success: false, 
          error: { 
            message: "Phone number not found in our system. You need to be a customer to submit a review." 
          } 
        },
        { status: 404 }
      );
    }

    // Check if dress exists
    const dress = await DressModel.findById(dressId);
    if (!dress) {
      return NextResponse.json(
        { success: false, error: { message: "Dress not found" } },
        { status: 404 }
      );
    }

    // Check if customer has rented this dress before (completed rental)
    const rental = await RentalModel.findOne({
      customer: customer._id,
      dress: dressId,
      status: "completed",
    });

    if (!rental) {
      return NextResponse.json(
        { 
          success: false, 
          error: { 
            message: "You can only review dresses that you have rented before." 
          } 
        },
        { status: 403 }
      );
    }

    // Check if customer already reviewed this dress
    const existingReview = await ReviewModel.findOne({
      customer: customer._id,
      dress: dressId,
    });

    if (existingReview) {
      return NextResponse.json(
        { 
          success: false, 
          error: { 
            message: "You have already submitted a review for this dress." 
          } 
        },
        { status: 400 }
      );
    }

    // Create the review (inactive by default)
    const review = await ReviewModel.create({
      dress: dressId,
      customer: customer._id,
      rental: rental._id,
      rating,
      comment,
      isActive: false,
    });

    return NextResponse.json(
      {
        success: true,
        data: review,
        message: "Thank you for your review! It will be visible after approval.",
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Create review error:", error);
    
    // Handle duplicate key error (already reviewed)
    if (error && typeof error === 'object' && 'code' in error && error.code === 11000) {
      return NextResponse.json(
        { 
          success: false, 
          error: { message: "You have already submitted a review for this dress." } 
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { success: false, error: { message: "Failed to submit review" } },
      { status: 500 }
    );
  }
}

// GET - Get active reviews for a dress (public)
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const dressId = searchParams.get("dressId");

    if (!dressId) {
      return NextResponse.json(
        { success: false, error: { message: "Dress ID is required" } },
        { status: 400 }
      );
    }

    // Get only active reviews
    const reviews = await ReviewModel.find({
      dress: dressId,
      isActive: true,
    })
      .populate("customer", "name")
      .sort({ createdAt: -1 })
      .lean();

    // Transform to public format (hide sensitive info)
    const publicReviews = reviews.map((review: {
      _id: unknown;
      customer?: { name?: string } | null;
      rating: number;
      comment: string;
      createdAt: Date;
    }) => ({
      _id: review._id,
      customerName: review.customer?.name || "Anonymous",
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
    }));

    // Calculate average rating
    const avgRating = reviews.length > 0
      ? reviews.reduce((sum: number, r: { rating: number }) => sum + r.rating, 0) / reviews.length
      : 0;

    return NextResponse.json({
      success: true,
      data: {
        reviews: publicReviews,
        averageRating: Math.round(avgRating * 10) / 10,
        totalReviews: reviews.length,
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

