import { NextRequest } from "next/server";
import { rentalController } from "@/lib/api/controllers/rental.controller";
import { requirePermission } from "@/lib/api/middleware/permission.middleware";
import { PERMISSIONS } from "@/lib/constants";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return requirePermission(request, [PERMISSIONS.RENTALS_READ], async () => {
    return await rentalController.getById(id);
  });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return requirePermission(request, [PERMISSIONS.RENTALS_UPDATE], async () => {
    return await rentalController.update(id, request);
  });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return requirePermission(request, [PERMISSIONS.RENTALS_CANCEL], async () => {
    return await rentalController.delete(id);
  });
}
