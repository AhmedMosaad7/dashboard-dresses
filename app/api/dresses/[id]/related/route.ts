import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/config/database';
import { dressController } from '@/lib/api/controllers/dress.controller';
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
    requirePermission(authenticatedRequest.user, PERMISSIONS.DRESSES_READ);

    const result = await dressController.findRelated(params.id);

    return buildSuccess(result);
  } catch (error) {
    return handleError(error);
  }
}

