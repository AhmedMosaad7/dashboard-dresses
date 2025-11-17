import { NextRequest } from "next/server";
import { userController } from "@/lib/api/controllers/user.controller";
import { requirePermission } from "@/lib/api/middleware/permission.middleware";
import { PERMISSIONS } from "@/lib/constants";

export async function GET(request: NextRequest) {
  return requirePermission(request, [PERMISSIONS.USERS_READ], async () => {
    return await userController.getAll(request);
  });
}

export async function POST(request: NextRequest) {
  return requirePermission(request, [PERMISSIONS.USERS_CREATE], async () => {
    return await userController.create(request);
  });
}
