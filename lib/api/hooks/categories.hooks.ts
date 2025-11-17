import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCategories, getCategory, createCategory, updateCategory, deleteCategory, CategoriesParams } from "../client/categories.api";
import { CreateCategoryDTO, UpdateCategoryDTO } from "@/types/category.type";

export function useCategories(params?: CategoriesParams) {
  return useQuery({
    queryKey: ["categories", "list", params],
    queryFn: () => getCategories(params),
    staleTime: 30000, // 30 seconds
  });
}

export function useCategory(id: string | null) {
  return useQuery({
    queryKey: ["categories", "detail", id],
    queryFn: () => getCategory(id!),
    enabled: !!id,
    staleTime: 30000,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCategoryDTO) => createCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCategoryDTO }) => updateCategory(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories", "detail", variables.id] });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

