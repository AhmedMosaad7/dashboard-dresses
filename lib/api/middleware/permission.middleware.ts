import { AuthenticatedRequest } from './auth.middleware';
import { ROLES } from '@/lib/constants';
import { Permission, ROLE_PERMISSIONS } from '@/types/permissions.type';
import { AuthorizationError } from '../utils/errors';

export function hasPermission(user: AuthenticatedRequest['user'], permission: Permission): boolean {
  if (!user) return false;

  const userPermissions = ROLE_PERMISSIONS[user.role as keyof typeof ROLE_PERMISSIONS];
  return userPermissions.includes(permission);
}

export function requirePermission(user: AuthenticatedRequest['user'], permission: Permission): void {
  if (!hasPermission(user, permission)) {
    throw new AuthorizationError(`You do not have permission: ${permission}`);
  }
}

export function requireSuperAdmin(user: AuthenticatedRequest['user']): void {
  if (user?.role !== ROLES.SUPER_ADMIN) {
    throw new AuthorizationError('Only super admins can perform this action');
  }
}

export function canAccessBranch(user: AuthenticatedRequest['user'], branchId: string): boolean {
  if (!user) return false;

  // Super admin can access all branches
  if (user.role === ROLES.SUPER_ADMIN) {
    return true;
  }

  // Branch admin can only access assigned branches
  if (user.role === ROLES.BRANCH_ADMIN) {
    return user.assignedBranches.includes(branchId);
  }

  return false;
}

export function requireBranchAccess(user: AuthenticatedRequest['user'], branchId: string): void {
  if (!canAccessBranch(user, branchId)) {
    throw new AuthorizationError('You do not have access to this branch');
  }
}

export function getAccessibleBranches(user: AuthenticatedRequest['user']): string[] | null {
  if (!user) return null;

  // Super admin has access to all branches (return null to indicate no filter needed)
  if (user.role === ROLES.SUPER_ADMIN) {
    return null;
  }

  // Branch admin only has access to assigned branches
  return user.assignedBranches;
}

