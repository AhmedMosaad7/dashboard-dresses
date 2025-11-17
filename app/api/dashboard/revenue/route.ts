import { NextRequest } from "next/server";
import { dashboardController } from "@/lib/api/controllers/dashboard.controller";
import { requirePermission } from "@/lib/api/middleware/permission.middleware";
import { PERMISSIONS } from "@/lib/constants";

export async function GET(request: NextRequest) {
  return requirePermission(request, [PERMISSIONS.DASHBOARD_VIEW_GLOBAL, PERMISSIONS.DASHBOARD_VIEW_BRANCH], async () => {
    return await dashboardController.getRevenue(request);
  });
}
