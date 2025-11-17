/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from "@/lib/api/client/http";
import { apiEndpoints } from "./endpoints";
import { PaginationMeta } from "@/types/api.type";
import { IBranch, CreateBranchDTO, UpdateBranchDTO } from "@/types/branch.type";

export interface BranchesParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export const getBranches = async (
  params?: BranchesParams
): Promise<PaginatedResponse<IBranch>> => {
  const queryParams: Record<string, any> = {};

  if (params?.page) queryParams.page = params.page;
  if (params?.limit) queryParams.limit = params.limit;
  if (params?.search) queryParams.search = params.search;
  const response: PaginatedResponse<IBranch> = await api.get(
    apiEndpoints.branches.list,
    queryParams,
  );

  // Extract data and pagination from response
  const result: PaginatedResponse<IBranch> = {
    data: response?.data || [],
    pagination: response?.pagination || {
      page: params?.page || 1,
      limit: params?.limit || 10,
      total: 0,
      totalPages: 1,
      hasNext: false,
      hasPrev: false,
    },
  };

  if (result.pagination) {
    const { page, totalPages } = result.pagination;
    result.pagination.hasPrev = page > 1;
    result.pagination.hasNext = page < totalPages;
  }

  return result;
};

export const getBranch = async (id: string): Promise<{ success: boolean; data: IBranch }> => {
  return api.get<{ success: boolean; data: IBranch }>(apiEndpoints.branches.detail(id));
};

export const createBranch = async (data: CreateBranchDTO): Promise<{ success: boolean; data: IBranch }> => {
  return api.post<{ success: boolean; data: IBranch }>(apiEndpoints.branches.list, data);
};

export const updateBranch = async (id: string, data: UpdateBranchDTO): Promise<{ success: boolean; data: IBranch }> => {
  return api.put<{ success: boolean; data: IBranch }>(apiEndpoints.branches.detail(id), data);
};

export const deleteBranch = async (id: string): Promise<{ success: boolean; message: string }> => {
  return api.delete<{ success: boolean; message: string }>(apiEndpoints.branches.detail(id));
};






