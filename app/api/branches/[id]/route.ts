import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/config/database';
import { branchController } from '@/lib/api/controllers/branch.controller';
import { requireAuth } from '@/lib/api/middleware/auth.middleware';
import { requirePermission, canAccessBranch } from '@/lib/api/middleware/permission.middleware';
import { buildSuccess, handleError } from '@/lib/api/utils/response';
import { PERMISSIONS, ROLES } from '@/lib/constants';
import { AuthorizationError } from '@/lib/api/utils/errors';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.BRANCHES_READ);

    // Check branch access for branch admins
    if (
      authenticatedRequest.user?.role === ROLES.BRANCH_ADMIN &&
      !canAccessBranch(authenticatedRequest.user, params.id)
    ) {
      throw new AuthorizationError('You do not have access to this branch');
    }

    const result = await branchController.findById(params.id);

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
    requirePermission(authenticatedRequest.user, PERMISSIONS.BRANCHES_UPDATE);

    const body = await request.json();
    const result = await branchController.update(params.id, body);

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
    requirePermission(authenticatedRequest.user, PERMISSIONS.BRANCHES_DELETE);

    const result = await branchController.delete(params.id);

    return buildSuccess(result);
  } catch (error) {
    return handleError(error);
  }
}

