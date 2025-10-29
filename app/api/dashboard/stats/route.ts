import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/config/database';
import { dashboardController } from '@/lib/api/controllers/dashboard.controller';
import { requireAuth } from '@/lib/api/middleware/auth.middleware';
import { hasPermission, getAccessibleBranches } from '@/lib/api/middleware/permission.middleware';
import { buildSuccess, handleError } from '@/lib/api/utils/response';
import { PERMISSIONS } from '@/lib/constants';
import { AuthorizationError } from '@/lib/api/utils/errors';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);

    // Check if user has global or branch dashboard access
    const hasGlobalAccess = hasPermission(authenticatedRequest.user, PERMISSIONS.DASHBOARD_VIEW_GLOBAL);
    const hasBranchAccess = hasPermission(authenticatedRequest.user, PERMISSIONS.DASHBOARD_VIEW_BRANCH);

    if (!hasGlobalAccess && !hasBranchAccess) {
      throw new AuthorizationError('You do not have permission to view dashboard statistics');
    }

    // Get accessible branches for the user
    const accessibleBranches = hasGlobalAccess ? null : getAccessibleBranches(authenticatedRequest.user);

    const result = await dashboardController.getStats(accessibleBranches);

    return buildSuccess(result);
  } catch (error) {
    return handleError(error);
  }
}

