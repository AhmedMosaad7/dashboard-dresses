import { NextRequest } from "next/server";
import { customerController } from "@/lib/api/controllers/customer.controller";
import { requirePermission } from "@/lib/api/middleware/permission.middleware";
import { PERMISSIONS } from "@/lib/constants";

export async function GET(request: NextRequest) {
  return requirePermission(request, [PERMISSIONS.CUSTOMERS_READ], async () => {
    return await customerController.getAll(request);
  });
}

export async function POST(request: NextRequest) {
  return requirePermission(request, [PERMISSIONS.CUSTOMERS_CREATE], async () => {
    return await customerController.create(request);
  });
}
