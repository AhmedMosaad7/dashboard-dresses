import { NextRequest } from "next/server";
import { rentalController } from "@/lib/api/controllers/rental.controller";
import { requirePermission } from "@/lib/api/middleware/permission.middleware";
import { PERMISSIONS } from "@/lib/constants";

export async function GET(request: NextRequest) {
  return requirePermission(request, [PERMISSIONS.RENTALS_READ], async () => {
    return await rentalController.getAll(request);
  });
}

export async function POST(request: NextRequest) {
  return requirePermission(request, [PERMISSIONS.RENTALS_CREATE], async () => {
    return await rentalController.create(request);
  });
}
