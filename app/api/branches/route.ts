import { NextRequest } from "next/server";
import { branchController } from "@/lib/api/controllers/branch.controller";
import { requirePermission } from "@/lib/api/middleware/permission.middleware";
import { PERMISSIONS } from "@/lib/constants";

export async function GET(request: NextRequest) {
  return requirePermission(request, [PERMISSIONS.BRANCHES_READ], async () => {
    return await branchController.getAll(request);
  });
}

export async function POST(request: NextRequest) {
  return requirePermission(request, [PERMISSIONS.BRANCHES_CREATE], async () => {
    return await branchController.create(request);
  });
}
