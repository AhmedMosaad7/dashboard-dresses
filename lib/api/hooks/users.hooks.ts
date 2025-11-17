import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getUsers, getUser, createUser, updateUser, deleteUser, UsersParams } from "../client/users.api";
import { CreateUserDTO, UpdateUserDTO } from "@/types/user.type";

export function useUsers(params?: UsersParams) {
  return useQuery({
    queryKey: ["users", "list", params],
    queryFn: () => getUsers(params),
    staleTime: 30000, // 30 seconds
  });
}

export function useUser(id: string | null) {
  return useQuery({
    queryKey: ["users", "detail", id],
    queryFn: () => getUser(id!),
    enabled: !!id,
    staleTime: 30000,
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateUserDTO) => createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserDTO }) => updateUser(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["users", "detail", variables.id] });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}






