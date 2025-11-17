import { NextRequest } from "next/server";
import { categoryController } from "@/lib/api/controllers/category.controller";
import { requirePermission } from "@/lib/api/middleware/permission.middleware";
import { PERMISSIONS } from "@/lib/constants";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return requirePermission(request, [PERMISSIONS.CATEGORIES_READ], async () => {
    return await categoryController.getById(id);
  });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return requirePermission(request, [PERMISSIONS.CATEGORIES_UPDATE], async () => {
    return await categoryController.update(id, request);
  });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return requirePermission(request, [PERMISSIONS.CATEGORIES_DELETE], async () => {
    return await categoryController.delete(id);
  });
}
