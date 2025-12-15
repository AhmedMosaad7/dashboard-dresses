import { NextRequest } from "next/server";
import { publicController } from "@/lib/api/controllers/public.controller";

export async function GET(request: NextRequest) {
  return await publicController.getDresses(request);
}
