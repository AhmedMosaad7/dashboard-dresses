import { NextRequest } from "next/server";
import { publicController } from "@/lib/api/controllers/public.controller";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return await publicController.getDressById(id);
}
