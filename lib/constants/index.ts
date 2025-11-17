export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  BRANCH_ADMIN: 'branch_admin',
} as const;

export const PERMISSIONS = {
  // Auth
  AUTH_CHANGE_PASSWORD: 'auth:change_password',
  
  // Users
  USERS_CREATE: 'users:create',
  USERS_READ: 'users:read',
  USERS_UPDATE: 'users:update',
  USERS_DELETE: 'users:delete',
  USERS_ASSIGN_BRANCHES: 'users:assign_branches',
  
  // Roles
  ROLES_ASSIGN_BRANCH_ADMIN: 'roles:assign_branch_admin',
  
  // Branches
  BRANCHES_CREATE: 'branches:create',
  BRANCHES_READ: 'branches:read',
  BRANCHES_UPDATE: 'branches:update',
  BRANCHES_DELETE: 'branches:delete',
  BRANCHES_ASSIGN_ADMINS: 'branches:assign_admins',
  
  // Categories
  CATEGORIES_CREATE: 'categories:create',
  CATEGORIES_READ: 'categories:read',
  CATEGORIES_UPDATE: 'categories:update',
  CATEGORIES_DELETE: 'categories:delete',
  
  // Dresses
  DRESSES_CREATE: 'dresses:create',
  DRESSES_READ: 'dresses:read',
  DRESSES_UPDATE: 'dresses:update',
  DRESSES_DELETE: 'dresses:delete',
  DRESSES_UPLOAD_PHOTO: 'dresses:upload_photo',
  DRESSES_RELATE: 'dresses:relate',
  
  // Discounts
  DISCOUNTS_CREATE: 'discounts:create',
  DISCOUNTS_READ: 'discounts:read',
  DISCOUNTS_UPDATE: 'discounts:update',
  DISCOUNTS_DELETE: 'discounts:delete',
  DISCOUNTS_ACTIVATE: 'discounts:activate',
  DISCOUNTS_DEACTIVATE: 'discounts:deactivate',
  
  // Customers
  CUSTOMERS_CREATE: 'customers:create',
  CUSTOMERS_READ: 'customers:read',
  CUSTOMERS_UPDATE: 'customers:update',
  CUSTOMERS_DELETE: 'customers:delete',
  
  // Rentals
  RENTALS_CREATE: 'rentals:create',
  RENTALS_READ: 'rentals:read',
  RENTALS_UPDATE: 'rentals:update',
  RENTALS_ACCEPT: 'rentals:accept',
  RENTALS_CANCEL: 'rentals:cancel',
  RENTALS_COMPLETE: 'rentals:complete',
  RENTALS_PRICE_OVERRIDE: 'rentals:price_override',
  
  // Dashboard
  DASHBOARD_VIEW_GLOBAL: 'dashboard:view_global',
  DASHBOARD_VIEW_BRANCH: 'dashboard:view_branch',
  
  // Reports
  REPORTS_VIEW_REVENUE_GLOBAL: 'reports:view_revenue_global',
  REPORTS_VIEW_REVENUE_BRANCH: 'reports:view_revenue_branch',
} as const;

export const RENTAL_STATUS = {
  PENDING: 'pending',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;

export const DISCOUNT_TYPE = {
  FIXED: 'fixed',
  PERCENTAGE: 'percentage',
} as const;

export const DISCOUNT_APPLY_TO = {
  ALL: 'all',
  CATEGORY: 'category',
  BRANCH: 'branch',
} as const;





