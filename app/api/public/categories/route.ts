import { publicController } from "@/lib/api/controllers/public.controller";

export async function GET() {
  return await publicController.getCategories();
}
