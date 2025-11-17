/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from "@/lib/api/client/http";
import { apiEndpoints } from "./endpoints";
import { IRental, CreateRentalDTO, UpdateRentalDTO } from "@/types/rental.type";
import { PaginatedResponse } from "./categories.api";

export interface RentalsParams {
  page?: number;
  limit?: number;
  status?: string;
  customerId?: string;
  dressId?: string;
}

export const getRentals = async (
  params?: RentalsParams
): Promise<PaginatedResponse<IRental>> => {
  const queryParams: Record<string, any> = {};

  if (params?.page) queryParams.page = params.page;
  if (params?.limit) queryParams.limit = params.limit;
  if (params?.status) queryParams.status = params.status;
  if (params?.customerId) queryParams.customerId = params.customerId;
  if (params?.dressId) queryParams.dressId = params.dressId;

  const response: PaginatedResponse<IRental> = await api.get(
    apiEndpoints.rentals.list,
    queryParams,
  );

  const result: PaginatedResponse<IRental> = {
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

export const getRental = async (id: string): Promise<{ success: boolean; data: IRental }> => {
  return api.get<{ success: boolean; data: IRental }>(apiEndpoints.rentals.detail(id));
};

export const createRental = async (data: CreateRentalDTO): Promise<{ success: boolean; data: IRental }> => {
  return api.post<{ success: boolean; data: IRental }>(apiEndpoints.rentals.list, data);
};

export const updateRental = async (id: string, data: UpdateRentalDTO): Promise<{ success: boolean; data: IRental }> => {
  return api.put<{ success: boolean; data: IRental }>(apiEndpoints.rentals.detail(id), data);
};

export const cancelRental = async (id: string): Promise<{ success: boolean; data: IRental }> => {
  return api.put<{ success: boolean; data: IRental }>(apiEndpoints.rentals.detail(id), { status: "cancelled" });
};

export const completeRental = async (id: string): Promise<{ success: boolean; data: IRental }> => {
  return api.put<{ success: boolean; data: IRental }>(apiEndpoints.rentals.detail(id), { status: "completed" });
};

export const acceptRental = async (id: string): Promise<{ success: boolean; data: IRental }> => {
  return api.put<{ success: boolean; data: IRental }>(`${apiEndpoints.rentals.detail(id)}/accept`, {});
};

