import { NextRequest } from "next/server";
import { getServerSession } from "@/lib/api/utils/server-session";
import { reviewController } from "@/lib/api/controllers/review.controller";
import { NextResponse } from "next/server";

// GET - Get all reviews (admin)
export async function GET(request: NextRequest) {
  const session = await getServerSession(request);
  if (!session) {
    return NextResponse.json(
      { success: false, error: { message: "Unauthorized" } },
      { status: 401 }
    );
  }

  return await reviewController.getAll(request);
}
