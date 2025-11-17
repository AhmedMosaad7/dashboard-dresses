import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getDresses, getDress, createDress, updateDress, deleteDress, uploadDressPhoto, DressesParams } from "../client/dresses.api";
import { CreateDressDTO, UpdateDressDTO } from "@/types/dress.type";

export function useDresses(params?: DressesParams) {
  return useQuery({
    queryKey: ["dresses", "list", params],
    queryFn: () => getDresses(params),
    staleTime: 30000,
  });
}

export function useDress(id: string | null) {
  return useQuery({
    queryKey: ["dresses", "detail", id],
    queryFn: () => getDress(id!),
    enabled: !!id,
    staleTime: 30000,
  });
}

export function useCreateDress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateDressDTO) => createDress(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dresses"] });
    },
  });
}

export function useUpdateDress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateDressDTO }) => updateDress(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["dresses"] });
      queryClient.invalidateQueries({ queryKey: ["dresses", "detail", variables.id] });
    },
  });
}

export function useDeleteDress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteDress(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dresses"] });
    },
  });
}

export function useUploadDressPhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) => uploadDressPhoto(id, file),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["dresses"] });
      queryClient.invalidateQueries({ queryKey: ["dresses", "detail", variables.id] });
    },
  });
}

