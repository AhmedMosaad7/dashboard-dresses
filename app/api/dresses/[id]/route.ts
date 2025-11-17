import { NextRequest } from "next/server";
import { dressController } from "@/lib/api/controllers/dress.controller";
import { requirePermission } from "@/lib/api/middleware/permission.middleware";
import { PERMISSIONS } from "@/lib/constants";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return requirePermission(request, [PERMISSIONS.DRESSES_READ], async () => {
    return await dressController.getById(id);
  });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return requirePermission(request, [PERMISSIONS.DRESSES_UPDATE], async () => {
    return await dressController.update(id, request);
  });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return requirePermission(request, [PERMISSIONS.DRESSES_DELETE], async () => {
    return await dressController.delete(id);
  });
}
