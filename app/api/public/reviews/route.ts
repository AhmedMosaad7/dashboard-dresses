import { NextRequest } from "next/server";
import { publicController } from "@/lib/api/controllers/public.controller";

// GET - Get active reviews for a dress (public)
export async function GET(request: NextRequest) {
  return await publicController.getReviews(request);
}

// POST - Submit a new review (public, no auth required)
export async function POST(request: NextRequest) {
  return await publicController.createReview(request);
}
