/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from "@/lib/api/client/http";
import { apiEndpoints } from "./endpoints";
import { PaginationMeta } from "@/types/api.type";
import { IDiscount, CreateDiscountDTO, UpdateDiscountDTO } from "@/types/discount.type";

export interface DiscountsParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export const getDiscounts = async (
  params?: DiscountsParams
): Promise<PaginatedResponse<IDiscount>> => {
  const queryParams: Record<string, any> = {};

  if (params?.page) queryParams.page = params.page;
  if (params?.limit) queryParams.limit = params.limit;
  if (params?.search) queryParams.search = params.search;
  const response: PaginatedResponse<IDiscount> = await api.get(
    apiEndpoints.discounts.list,
    queryParams,
  );

  // Extract data and pagination from response
  const result: PaginatedResponse<IDiscount> = {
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

export const getDiscount = async (id: string): Promise<{ success: boolean; data: IDiscount }> => {
  return api.get<{ success: boolean; data: IDiscount }>(apiEndpoints.discounts.detail(id));
};

export const createDiscount = async (data: CreateDiscountDTO): Promise<{ success: boolean; data: IDiscount }> => {
  return api.post<{ success: boolean; data: IDiscount }>(apiEndpoints.discounts.list, data);
};

export const updateDiscount = async (id: string, data: UpdateDiscountDTO): Promise<{ success: boolean; data: IDiscount }> => {
  return api.put<{ success: boolean; data: IDiscount }>(apiEndpoints.discounts.detail(id), data);
};

export const deleteDiscount = async (id: string): Promise<{ success: boolean; message: string }> => {
  return api.delete<{ success: boolean; message: string }>(apiEndpoints.discounts.detail(id));
};

export const activateDiscount = async (id: string): Promise<{ success: boolean; data: IDiscount }> => {
  return api.put<{ success: boolean; data: IDiscount }>(apiEndpoints.discounts.detail(id), { isActive: true });
};

export const deactivateDiscount = async (id: string): Promise<{ success: boolean; data: IDiscount }> => {
  return api.put<{ success: boolean; data: IDiscount }>(apiEndpoints.discounts.detail(id), { isActive: false });
};






