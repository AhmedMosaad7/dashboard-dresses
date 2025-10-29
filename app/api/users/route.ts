import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/config/database';
import { userController } from '@/lib/api/controllers/user.controller';
import { requireAuth } from '@/lib/api/middleware/auth.middleware';
import { requirePermission, getAccessibleBranches } from '@/lib/api/middleware/permission.middleware';
import { buildSuccess, buildPaginatedSuccess, handleError } from '@/lib/api/utils/response';
import { parsePaginationParams } from '@/lib/api/utils/query';
import { PERMISSIONS } from '@/lib/constants';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.USERS_READ);

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || undefined;
    const { page, limit, skip } = parsePaginationParams(searchParams);

    // Get accessible branches for the user
    const accessibleBranches = getAccessibleBranches(authenticatedRequest.user);

    const result = await userController.findAll(search, skip, limit, accessibleBranches);

    return buildPaginatedSuccess(result.items, result.total, page, limit);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.USERS_CREATE);

    const body = await request.json();
    const result = await userController.create(body);

    return buildSuccess(result, 201);
  } catch (error) {
    return handleError(error);
  }
}

