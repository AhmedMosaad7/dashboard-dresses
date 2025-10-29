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

    // Check if user has global or branch revenue access
    const hasGlobalAccess = hasPermission(authenticatedRequest.user, PERMISSIONS.REPORTS_VIEW_REVENUE_GLOBAL);
    const hasBranchAccess = hasPermission(authenticatedRequest.user, PERMISSIONS.REPORTS_VIEW_REVENUE_BRANCH);

    if (!hasGlobalAccess && !hasBranchAccess) {
      throw new AuthorizationError('You do not have permission to view revenue reports');
    }

    // Get accessible branches for the user
    const accessibleBranches = hasGlobalAccess ? null : getAccessibleBranches(authenticatedRequest.user);

    const result = await dashboardController.getRevenueByOwner(accessibleBranches);

    return buildSuccess(result);
  } catch (error) {
    return handleError(error);
  }
}

