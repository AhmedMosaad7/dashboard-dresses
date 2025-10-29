import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/config/database';
import { categoryController } from '@/lib/api/controllers/category.controller';
import { requireAuth } from '@/lib/api/middleware/auth.middleware';
import { requirePermission } from '@/lib/api/middleware/permission.middleware';
import { buildSuccess, buildPaginatedSuccess, handleError } from '@/lib/api/utils/response';
import { parsePaginationParams } from '@/lib/api/utils/query';
import { PERMISSIONS } from '@/lib/constants';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.CATEGORIES_READ);

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || undefined;
    const { page, limit, skip } = parsePaginationParams(searchParams);

    const result = await categoryController.findAll(search, skip, limit);

    return buildPaginatedSuccess(result.items, result.total, page, limit);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.CATEGORIES_CREATE);

    const body = await request.json();
    const result = await categoryController.create(body);

    return buildSuccess(result, 201);
  } catch (error) {
    return handleError(error);
  }
}

