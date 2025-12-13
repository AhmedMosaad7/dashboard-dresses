import { NextResponse } from "next/server";
import { BranchModel } from "@/models";
import { connectDB } from "@/lib/config/database";

export async function GET() {
  try {
    await connectDB();

    // Only return active branches with their details
    const branches = await BranchModel.find({ isActive: true })
      .select("name address phone latitude longitude")
      .sort({ name: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      data: branches,
    });
  } catch (error) {
    console.error("Public branches error:", error);
    return NextResponse.json(
      { success: false, error: { message: "Failed to fetch branches" } },
      { status: 500 }
    );
  }
}

