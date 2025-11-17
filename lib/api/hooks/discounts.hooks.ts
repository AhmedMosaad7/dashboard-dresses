import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getDiscounts, getDiscount, createDiscount, updateDiscount, deleteDiscount, activateDiscount, deactivateDiscount, DiscountsParams } from "../client/discounts.api";
import { CreateDiscountDTO, UpdateDiscountDTO } from "@/types/discount.type";

export function useDiscounts(params?: DiscountsParams) {
  return useQuery({
    queryKey: ["discounts", "list", params],
    queryFn: () => getDiscounts(params),
    staleTime: 30000, // 30 seconds
  });
}

export function useDiscount(id: string | null) {
  return useQuery({
    queryKey: ["discounts", "detail", id],
    queryFn: () => getDiscount(id!),
    enabled: !!id,
    staleTime: 30000,
  });
}

export function useCreateDiscount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateDiscountDTO) => createDiscount(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["discounts"] });
    },
  });
}

export function useUpdateDiscount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateDiscountDTO }) => updateDiscount(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["discounts"] });
      queryClient.invalidateQueries({ queryKey: ["discounts", "detail", variables.id] });
    },
  });
}

export function useDeleteDiscount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteDiscount(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["discounts"] });
    },
  });
}

export function useActivateDiscount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => activateDiscount(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["discounts"] });
    },
  });
}

export function useDeactivateDiscount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deactivateDiscount(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["discounts"] });
    },
  });
}






