import { NextRequest } from "next/server";
import { dressController } from "@/lib/api/controllers/dress.controller";
import { requirePermission } from "@/lib/api/middleware/permission.middleware";
import { PERMISSIONS } from "@/lib/constants";

export async function GET(request: NextRequest) {
  return requirePermission(request, [PERMISSIONS.DRESSES_READ], async () => {
    return await dressController.getAll(request);
  });
}

export async function POST(request: NextRequest) {
  return requirePermission(request, [PERMISSIONS.DRESSES_CREATE], async () => {
    return await dressController.create(request);
  });
}
