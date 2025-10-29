import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/config/database';
import { discountController } from '@/lib/api/controllers/discount.controller';
import { requireAuth } from '@/lib/api/middleware/auth.middleware';
import { requirePermission } from '@/lib/api/middleware/permission.middleware';
import { buildSuccess, handleError } from '@/lib/api/utils/response';
import { PERMISSIONS } from '@/lib/constants';
import { ValidationError } from '@/lib/api/utils/errors';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.DISCOUNTS_READ);

    const searchParams = request.nextUrl.searchParams;
    const dressId = searchParams.get('dressId');
    const originalPrice = searchParams.get('originalPrice');

    if (!dressId || !originalPrice) {
      throw new ValidationError('dressId and originalPrice are required');
    }

    const price = parseFloat(originalPrice);
    if (isNaN(price) || price < 0) {
      throw new ValidationError('Invalid originalPrice');
    }

    const result = await discountController.calculateDiscount(dressId, price);

    return buildSuccess(result);
  } catch (error) {
    return handleError(error);
  }
}

