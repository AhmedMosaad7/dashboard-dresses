import { NextRequest, NextResponse } from "next/server";
import { CustomerModel, RentalModel, ReviewModel } from "@/models";
import { connectDB } from "@/lib/config/database";

// POST - Check if a customer can review a dress
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { dressId, phone } = body;

    if (!dressId || !phone) {
      return NextResponse.json(
        { success: false, error: { message: "Dress ID and phone are required" } },
        { status: 400 }
      );
    }

    // Find customer by phone
    const customer = await CustomerModel.findOne({ phone: phone.trim() });
    if (!customer) {
      return NextResponse.json({
        success: true,
        data: {
          canReview: false,
          reason: "phone_not_found",
          message: "Phone number not found in our system.",
        },
      });
    }

    // Check if customer has rented this dress before (completed rental)
    const rental = await RentalModel.findOne({
      customer: customer._id,
      dress: dressId,
      status: "completed",
    });

    if (!rental) {
      return NextResponse.json({
        success: true,
        data: {
          canReview: false,
          reason: "not_rented",
          message: "You haven't rented this dress before.",
        },
      });
    }

    // Check if customer already reviewed this dress
    const existingReview = await ReviewModel.findOne({
      customer: customer._id,
      dress: dressId,
    });

    if (existingReview) {
      return NextResponse.json({
        success: true,
        data: {
          canReview: false,
          reason: "already_reviewed",
          message: "You have already submitted a review for this dress.",
        },
      });
    }

    // Customer can review
    return NextResponse.json({
      success: true,
      data: {
        canReview: true,
        customerName: customer.name,
        message: "You can submit a review for this dress.",
      },
    });
  } catch (error) {
    console.error("Check review eligibility error:", error);
    return NextResponse.json(
      { success: false, error: { message: "Failed to check review eligibility" } },
      { status: 500 }
    );
  }
}

