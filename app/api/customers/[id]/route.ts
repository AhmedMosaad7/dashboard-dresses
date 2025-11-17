import { NextRequest } from "next/server";
import { customerController } from "@/lib/api/controllers/customer.controller";
import { requirePermission } from "@/lib/api/middleware/permission.middleware";
import { PERMISSIONS } from "@/lib/constants";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return requirePermission(request, [PERMISSIONS.CUSTOMERS_READ], async () => {
    return await customerController.getById(id);
  });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return requirePermission(request, [PERMISSIONS.CUSTOMERS_UPDATE], async () => {
    return await customerController.update(id, request);
  });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return requirePermission(request, [PERMISSIONS.CUSTOMERS_DELETE], async () => {
    return await customerController.delete(id);
  });
}
