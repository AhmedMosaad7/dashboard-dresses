import { NextRequest } from "next/server";
import { discountController } from "@/lib/api/controllers/discount.controller";
import { requirePermission } from "@/lib/api/middleware/permission.middleware";
import { PERMISSIONS } from "@/lib/constants";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return requirePermission(request, [PERMISSIONS.DISCOUNTS_READ], async () => {
    return await discountController.getById(id);
  });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return requirePermission(request, [PERMISSIONS.DISCOUNTS_UPDATE], async () => {
    return await discountController.update(id, request);
  });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return requirePermission(request, [PERMISSIONS.DISCOUNTS_DELETE], async () => {
    return await discountController.delete(id);
  });
}
