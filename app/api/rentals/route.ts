import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/config/database';
import { rentalController } from '@/lib/api/controllers/rental.controller';
import { requireAuth } from '@/lib/api/middleware/auth.middleware';
import { requirePermission, getAccessibleBranches } from '@/lib/api/middleware/permission.middleware';
import { buildSuccess, buildPaginatedSuccess, handleError } from '@/lib/api/utils/response';
import { parsePaginationParams } from '@/lib/api/utils/query';
import { PERMISSIONS } from '@/lib/constants';
import { RentalFilters } from '@/types';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.RENTALS_READ);

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || undefined;
    const { page, limit, skip } = parsePaginationParams(searchParams);

    const filters: RentalFilters = {
      status: searchParams.get('status') || undefined,
      branchId: searchParams.get('branchId') || undefined,
      customerId: searchParams.get('customerId') || undefined,
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
    };

    // Get accessible branches for the user
    const accessibleBranches = getAccessibleBranches(authenticatedRequest.user);

    const result = await rentalController.findAll(search, filters, skip, limit, accessibleBranches);

    return buildPaginatedSuccess(result.items, result.total, page, limit);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.RENTALS_CREATE);

    const body = await request.json();
    const result = await rentalController.create(body);

    return buildSuccess(result, 201);
  } catch (error) {
    return handleError(error);
  }
}

