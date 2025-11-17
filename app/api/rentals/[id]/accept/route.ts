import { NextRequest } from "next/server";
import { rentalController } from "@/lib/api/controllers/rental.controller";
import { requirePermission } from "@/lib/api/middleware/permission.middleware";
import { PERMISSIONS } from "@/lib/constants";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return requirePermission(request, [PERMISSIONS.RENTALS_ACCEPT], async () => {
    return await rentalController.acceptRental(id);
  });
}





