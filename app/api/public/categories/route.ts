import { NextResponse } from "next/server";
import { CategoryModel } from "@/models";
import { connectDB } from "@/lib/config/database";

export async function GET() {
  try {
    await connectDB();

    const categories = await CategoryModel.find({})
      .sort({ name: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error("Public categories error:", error);
    return NextResponse.json(
      { success: false, error: { message: "Failed to fetch categories" } },
      { status: 500 }
    );
  }
}

