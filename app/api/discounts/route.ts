import { NextRequest } from "next/server";
import { discountController } from "@/lib/api/controllers/discount.controller";
import { requirePermission } from "@/lib/api/middleware/permission.middleware";
import { PERMISSIONS } from "@/lib/constants";

export async function GET(request: NextRequest) {
  return requirePermission(request, [PERMISSIONS.DISCOUNTS_READ], async () => {
    return await discountController.getAll(request);
  });
}

export async function POST(request: NextRequest) {
  return requirePermission(request, [PERMISSIONS.DISCOUNTS_CREATE], async () => {
    return await discountController.create(request);
  });
}
