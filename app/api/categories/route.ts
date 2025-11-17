import { NextRequest } from "next/server";
import { categoryController } from "@/lib/api/controllers/category.controller";
import { requirePermission } from "@/lib/api/middleware/permission.middleware";
import { PERMISSIONS } from "@/lib/constants";

export async function GET(request: NextRequest) {
  return requirePermission(request, [PERMISSIONS.CATEGORIES_READ], async () => {
    return await categoryController.getAll(request);
  });
}

export async function POST(request: NextRequest) {
  return requirePermission(request, [PERMISSIONS.CATEGORIES_CREATE], async () => {
    return await categoryController.create(request);
  });
}
