import { NextResponse } from "next/server";
import { DiscountModel, CategoryModel, BranchModel } from "@/models";
import { connectDB } from "@/lib/config/database";
import { Currency } from "@/lib/utils";

export async function GET() {
  try {
    await connectDB();

    const now = new Date();

    // Get active discounts that haven't expired
    const discounts = await DiscountModel.find({
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
    })
      .sort({ createdAt: -1 })
      .limit(5) // Limit to 5 most recent discounts
      .lean();

    // Format discounts and fetch target names
    const formattedDiscounts = await Promise.all(
      discounts.map(async (discount: {
        _id: unknown;
        type: string;
        value: number;
        applyTo: string;
        targetId?: unknown;
        endDate: Date;
      }) => {
        let targetName: string | null = null;

        // Fetch target name based on applyTo type
        if (discount.targetId && discount.applyTo !== "all") {
          const targetId = typeof discount.targetId === 'object' && discount.targetId !== null && '_id' in discount.targetId
            ? (discount.targetId as { _id: unknown })._id?.toString()
            : discount.targetId?.toString();

          if (targetId) {
            if (discount.applyTo === "category") {
              const category = await CategoryModel.findById(targetId).select("name").lean();
              targetName = category?.name || null;
            } else if (discount.applyTo === "branch") {
              const branch = await BranchModel.findById(targetId).select("name").lean();
              targetName = branch?.name || null;
            }
          }
        }

        return {
          _id: discount._id,
          type: discount.type,
          value: discount.value,
          applyTo: discount.applyTo,
          targetName,
          endDate: discount.endDate,
          displayText: formatDiscountText({
            type: discount.type,
            value: discount.value,
            applyTo: discount.applyTo,
            targetName,
          }),
        };
      })
    );

    return NextResponse.json({
      success: true,
      data: formattedDiscounts,
    });
  } catch (error) {
    console.error("Public discounts error:", error);
    return NextResponse.json(
      { success: false, error: { message: "Failed to fetch discounts" } },
      { status: 500 }
    );
  }
}

function formatDiscountText(discount: {
  type: string;
  value: number;
  applyTo: string;
  targetName: string | null;
}): string {
  const valueText = discount.type === "percentage" 
    ? `${discount.value}% OFF` 
    : `${Currency()}${discount.value} OFF`;
  
  let applyText = "";
  if (discount.applyTo === "all") {
    applyText = "on all dresses";
  } else if (discount.applyTo === "category" && discount.targetName) {
    applyText = `on ${discount.targetName} dresses`;
  } else if (discount.applyTo === "branch" && discount.targetName) {
    applyText = `at ${discount.targetName}`;
  }
  
  return `${valueText} ${applyText}`.trim();
}

