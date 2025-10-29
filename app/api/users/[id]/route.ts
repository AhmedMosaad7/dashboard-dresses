import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/config/database';
import { userController } from '@/lib/api/controllers/user.controller';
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
    requirePermission(authenticatedRequest.user, PERMISSIONS.USERS_READ);

    const result = await userController.findById(params.id);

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
    requirePermission(authenticatedRequest.user, PERMISSIONS.USERS_UPDATE);

    const body = await request.json();
    const result = await userController.update(params.id, body);

    return buildSuccess(result);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.USERS_DELETE);

    const result = await userController.delete(params.id);

    return buildSuccess(result);
  } catch (error) {
    return handleError(error);
  }
}

