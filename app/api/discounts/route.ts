import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/config/database';
import { discountController } from '@/lib/api/controllers/discount.controller';
import { requireAuth } from '@/lib/api/middleware/auth.middleware';
import { requirePermission } from '@/lib/api/middleware/permission.middleware';
import { buildSuccess, buildPaginatedSuccess, handleError } from '@/lib/api/utils/response';
import { parsePaginationParams } from '@/lib/api/utils/query';
import { PERMISSIONS } from '@/lib/constants';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.DISCOUNTS_READ);

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || undefined;
    const active = searchParams.get('active') || undefined;
    const branchId = searchParams.get('branchId') || undefined;
    const categoryId = searchParams.get('categoryId') || undefined;
    const { page, limit, skip } = parsePaginationParams(searchParams);

    const result = await discountController.findAll(search, active, branchId, categoryId, skip, limit);

    return buildPaginatedSuccess(result.items, result.total, page, limit);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.DISCOUNTS_CREATE);

    const body = await request.json();
    const result = await discountController.create(body);

    return buildSuccess(result, 201);
  } catch (error) {
    return handleError(error);
  }
}

