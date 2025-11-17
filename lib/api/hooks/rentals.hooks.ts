import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getRentals, getRental, createRental, updateRental, cancelRental, completeRental, acceptRental, RentalsParams } from "../client/rentals.api";
import { CreateRentalDTO, UpdateRentalDTO } from "@/types/rental.type";

export function useRentals(params?: RentalsParams) {
  return useQuery({
    queryKey: ["rentals", "list", params],
    queryFn: () => getRentals(params),
    staleTime: 30000,
  });
}

export function useRental(id: string | null) {
  return useQuery({
    queryKey: ["rentals", "detail", id],
    queryFn: () => getRental(id!),
    enabled: !!id,
    staleTime: 30000,
  });
}

export function useCreateRental() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateRentalDTO) => createRental(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rentals"] });
    },
  });
}

export function useUpdateRental() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRentalDTO }) => updateRental(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["rentals"] });
      queryClient.invalidateQueries({ queryKey: ["rentals", "detail", variables.id] });
    },
  });
}

export function useCancelRental() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cancelRental(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rentals"] });
    },
  });
}

export function useCompleteRental() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => completeRental(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rentals"] });
    },
  });
}

export function useAcceptRental() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => acceptRental(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rentals"] });
    },
  });
}

