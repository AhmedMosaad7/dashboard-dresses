/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from "@/lib/api/client/http";
import { apiEndpoints } from "./endpoints";
import { PaginationMeta } from "@/types/api.type";
import { ICategory, CreateCategoryDTO, UpdateCategoryDTO } from "@/types/category.type";

export interface CategoriesParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export const getCategories = async (
  params?: CategoriesParams
): Promise<PaginatedResponse<ICategory>> => {
  const queryParams: Record<string, any> = {};

  if (params?.page) queryParams.page = params.page;
  if (params?.limit) queryParams.limit = params.limit;
  if (params?.search) queryParams.search = params.search;
  const response: PaginatedResponse<ICategory> = await api.get(
    apiEndpoints.categories.list,
    queryParams,
  );

  // Extract data and pagination from response
  const result: PaginatedResponse<ICategory> = {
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

export const getCategory = async (id: string): Promise<{ success: boolean; data: ICategory }> => {
  return api.get<{ success: boolean; data: ICategory }>(apiEndpoints.categories.detail(id));
};

export const createCategory = async (data: CreateCategoryDTO): Promise<{ success: boolean; data: ICategory }> => {
  return api.post<{ success: boolean; data: ICategory }>(apiEndpoints.categories.list, data);
};

export const updateCategory = async (id: string, data: UpdateCategoryDTO): Promise<{ success: boolean; data: ICategory }> => {
  return api.put<{ success: boolean; data: ICategory }>(apiEndpoints.categories.detail(id), data);
};

export const deleteCategory = async (id: string): Promise<{ success: boolean; message: string }> => {
  return api.delete<{ success: boolean; message: string }>(apiEndpoints.categories.detail(id));
};

