/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from "@/lib/api/client/http";
import { apiEndpoints } from "./endpoints";
import { PaginationMeta } from "@/types/api.type";
import { IUser, CreateUserDTO, UpdateUserDTO } from "@/types/user.type";

export interface UsersParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export const getUsers = async (
  params?: UsersParams
): Promise<PaginatedResponse<IUser>> => {
  const queryParams: Record<string, any> = {};

  if (params?.page) queryParams.page = params.page;
  if (params?.limit) queryParams.limit = params.limit;
  if (params?.search) queryParams.search = params.search;
  const response: PaginatedResponse<IUser> = await api.get(
    apiEndpoints.users.list,
    queryParams,
  );

  // Extract data and pagination from response
  const result: PaginatedResponse<IUser> = {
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

export const getUser = async (id: string): Promise<{ success: boolean; data: IUser }> => {
  return api.get<{ success: boolean; data: IUser }>(apiEndpoints.users.detail(id));
};

export const createUser = async (data: CreateUserDTO): Promise<{ success: boolean; data: IUser }> => {
  return api.post<{ success: boolean; data: IUser }>(apiEndpoints.users.list, data);
};

export const updateUser = async (id: string, data: UpdateUserDTO): Promise<{ success: boolean; data: IUser }> => {
  return api.put<{ success: boolean; data: IUser }>(apiEndpoints.users.detail(id), data);
};

export const deleteUser = async (id: string): Promise<{ success: boolean; message: string }> => {
  return api.delete<{ success: boolean; message: string }>(apiEndpoints.users.detail(id));
};






