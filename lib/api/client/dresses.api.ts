/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from "@/lib/api/client/http";
import { apiEndpoints } from "./endpoints";
import { IDress, CreateDressDTO, UpdateDressDTO } from "@/types/dress.type";
import { PaginatedResponse } from "./categories.api";

export interface DressesParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  branch?: string;
}

export const getDresses = async (
  params?: DressesParams
): Promise<PaginatedResponse<IDress>> => {
  const queryParams: Record<string, any> = {};

  if (params?.page) queryParams.page = params.page;
  if (params?.limit) queryParams.limit = params.limit;
  if (params?.search) queryParams.search = params.search;
  if (params?.category) queryParams.category = params.category;
  if (params?.branch) queryParams.branch = params.branch;

  const response: PaginatedResponse<IDress> = await api.get(
    apiEndpoints.dresses.list,
    queryParams,
  );

  const result: PaginatedResponse<IDress> = {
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

export const getDress = async (id: string): Promise<{ success: boolean; data: IDress }> => {
  return api.get<{ success: boolean; data: IDress }>(apiEndpoints.dresses.detail(id));
};

export const createDress = async (data: CreateDressDTO): Promise<{ success: boolean; data: IDress }> => {
  return api.post<{ success: boolean; data: IDress }>(apiEndpoints.dresses.list, data);
};

export const updateDress = async (id: string, data: UpdateDressDTO): Promise<{ success: boolean; data: IDress }> => {
  return api.put<{ success: boolean; data: IDress }>(apiEndpoints.dresses.detail(id), data);
};

export const deleteDress = async (id: string): Promise<{ success: boolean; message: string }> => {
  return api.delete<{ success: boolean; message: string }>(apiEndpoints.dresses.detail(id));
};

export const uploadDressPhoto = async (id: string, file: File): Promise<{ success: boolean; data: IDress }> => {
  const formData = new FormData();
  formData.append("photo", file);

  const response = await fetch(apiEndpoints.dresses.detail(id), {
    method: "PUT",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Failed to upload photo");
  }

  return response.json();
};

