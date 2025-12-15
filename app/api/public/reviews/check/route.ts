import { NextRequest } from "next/server";
import { publicController } from "@/lib/api/controllers/public.controller";

// POST - Check if a customer can review a dress
export async function POST(request: NextRequest) {
  return await publicController.checkCanReview(request);
}
