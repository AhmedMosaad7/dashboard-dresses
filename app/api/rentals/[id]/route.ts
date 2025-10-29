import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/config/database';
import { rentalController } from '@/lib/api/controllers/rental.controller';
import { requireAuth } from '@/lib/api/middleware/auth.middleware';
import { requirePermission } from '@/lib/api/middleware/permission.middleware';
import { buildSuccess, handleError } from '@/lib/api/utils/response';
import { PERMISSIONS } from '@/lib/constants';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.RENTALS_READ);

    const result = await rentalController.findById(params.id);

    return buildSuccess(result);
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.RENTALS_UPDATE);

    const body = await request.json();
    const result = await rentalController.update(params.id, body);

    return buildSuccess(result);
  } catch (error) {
    return handleError(error);
  }
}

