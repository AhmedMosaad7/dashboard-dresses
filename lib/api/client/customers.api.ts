/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from "@/lib/api/client/http";
import { apiEndpoints } from "./endpoints";
import { ICustomer, CreateCustomerDTO, UpdateCustomerDTO } from "@/types/customer.type";
import { PaginatedResponse } from "./categories.api";

export interface CustomersParams {
  page?: number;
  limit?: number;
  search?: string;
}

export const getCustomers = async (
  params?: CustomersParams
): Promise<PaginatedResponse<ICustomer>> => {
  const queryParams: Record<string, any> = {};

  if (params?.page) queryParams.page = params.page;
  if (params?.limit) queryParams.limit = params.limit;
  if (params?.search) queryParams.search = params.search;

  const response: PaginatedResponse<ICustomer> = await api.get(
    apiEndpoints.customers.list,
      queryParams,
  );

  const result: PaginatedResponse<ICustomer> = {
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

export const getCustomer = async (id: string): Promise<{ success: boolean; data: ICustomer }> => {
  return api.get<{ success: boolean; data: ICustomer }>(apiEndpoints.customers.detail(id));
};

export const createCustomer = async (data: CreateCustomerDTO): Promise<{ success: boolean; data: ICustomer }> => {
  return api.post<{ success: boolean; data: ICustomer }>(apiEndpoints.customers.list, data);
};

export const updateCustomer = async (id: string, data: UpdateCustomerDTO): Promise<{ success: boolean; data: ICustomer }> => {
  return api.put<{ success: boolean; data: ICustomer }>(apiEndpoints.customers.detail(id), data);
};

export const deleteCustomer = async (id: string): Promise<{ success: boolean; message: string }> => {
  return api.delete<{ success: boolean; message: string }>(apiEndpoints.customers.detail(id));
};

