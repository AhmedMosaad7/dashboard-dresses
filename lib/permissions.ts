import { ROLE_PERMISSIONS, Permission, Role } from "@/types/permissions.type";
import { ROLES } from "@/lib/constants";

export function hasPermission(
  userRole: Role | undefined,
  permission: Permission
): boolean {
  if (!userRole) return false;
  const permissions = ROLE_PERMISSIONS[userRole];
  return permissions.includes(permission);
}

export function isSuperAdmin(userRole: Role | undefined): boolean {
  return userRole === ROLES.SUPER_ADMIN;
}

export function canAccessBranch(
  userRole: Role | undefined,
  userBranches: string[] | undefined,
  branchId: string
): boolean {
  if (!userRole) return false;
  if (userRole === ROLES.SUPER_ADMIN) return true;
  return userBranches?.includes(branchId) ?? false;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getAccessibleBranches(user: any): string[] | null {
  if (!user) return null;

  // Super admin has access to all branches (return null to indicate no filter needed)
  if (user.role === ROLES.SUPER_ADMIN) {
    return null;
  }

  // Branch admin only has access to assigned branches
  return user.assignedBranches || [];
}




