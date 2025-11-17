import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getBranches, getBranch, createBranch, updateBranch, deleteBranch, BranchesParams } from "../client/branches.api";
import { CreateBranchDTO, UpdateBranchDTO } from "@/types/branch.type";

export function useBranches(params?: BranchesParams) {
  return useQuery({
    queryKey: ["branches", "list", params],
    queryFn: () => getBranches(params),
    staleTime: 30000, // 30 seconds
  });
}

export function useBranch(id: string | null) {
  return useQuery({
    queryKey: ["branches", "detail", id],
    queryFn: () => getBranch(id!),
    enabled: !!id,
    staleTime: 30000,
  });
}

export function useCreateBranch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateBranchDTO) => createBranch(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["branches"] });
    },
  });
}

export function useUpdateBranch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateBranchDTO }) => updateBranch(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["branches"] });
      queryClient.invalidateQueries({ queryKey: ["branches", "detail", variables.id] });
    },
  });
}

export function useDeleteBranch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteBranch(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["branches"] });
    },
  });
}






