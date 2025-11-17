/* eslint-disable @typescript-eslint/no-explicit-any */
export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface QueryFilters {
  search?: string;
  page?: string;
  limit?: string;
  [key: string]: string | undefined;
}

export interface PaginationOptions {
  page: number;
  limit: number;
  sort?: string;
  order?: "asc" | "desc";
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiPaginatedResponse<T> {
  success: true;
  data: T[];
  pagination: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    message: string;
    code?: string;
    details?: unknown;
  };
}

export type LegacyApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;
export type LegacyApiListResponse<T> = ApiPaginatedResponse<T> | ApiErrorResponse;

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T = any> {
  success: boolean;
  data: T[];
  pagination: PaginationMeta;
  message?: string;
}

export interface ErrorResponse {
  success: false;
  message: string;
  error?: string;
  errorCode?: string;
  details?: any;
  stack?: string;
  statusCode: number;
  permissions?: {
    required: import("./permissions.type").Permission[];
    current: import("./permissions.type").Permission[];
  };
}

export interface QueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: "asc" | "desc";
  search?: string;
  [key: string]: any;
}

export interface DateRangeQuery {
  startDate?: string | Date;
  endDate?: string | Date;
}

export interface AuthPayload {
  userId: string;
  email: string;
  type: string;
  moderatorRole?: import("./user.type").ModeratorRole;
  permissions?: string[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  data: {
    user: any;
    accessToken: string;
    refreshToken: string;
  };
  message?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  success: boolean;
  data: {
    accessToken: string;
  };
  message?: string;
}




