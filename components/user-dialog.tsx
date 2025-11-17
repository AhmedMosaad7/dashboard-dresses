/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { ChangeEvent, useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { useCreateUser, useUpdateUser } from "@/lib/api/hooks/users.hooks";
import { IUser } from "@/types/user.type";
import { Role } from "@/types/permissions.type";
import { Checkbox } from "@/components/ui/checkbox";
import { useBranches } from "@/lib/api/hooks/branches.hooks";

interface UserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: IUser | null;
  onSuccess?: () => void;
}

interface UserFormData {
  email: string;
  name: string;
  password?: string;
  role: Role;
  isActive: boolean;
  assignedBranches: string[];
}

export function UserDialog({ open, onOpenChange, user, onSuccess }: UserDialogProps) {
  const { toast } = useToast();
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const { data: branchesData, isLoading: isBranchesLoading } = useBranches({ page: 1, limit: 100 });
  const { register, handleSubmit, control, formState: { errors }, reset, setValue } = useForm<UserFormData>({
    defaultValues: {
      email: user?.email || "",
      name: user?.name || "",
      role: user?.role || "branch_admin",
      isActive: user?.isActive ?? true,
      assignedBranches: user?.assignedBranches || [],
    }
  });

  const isActive = useWatch({ control, name: "isActive" });
  const role = (useWatch({ control, name: "role" }) || "branch_admin") as Role;

  useEffect(() => {
    if (open) {
      reset({
        email: user?.email || "",
        name: user?.name || "",
        role: user?.role || "branch_admin",
        isActive: user?.isActive ?? true,
        assignedBranches: user?.assignedBranches || [],
      });
    }
  }, [open, user, reset]);

  useEffect(() => {
    if (role !== "branch_admin") {
      setValue("assignedBranches", []);
    }
  }, [role, setValue]);

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const onSubmit = async (data: UserFormData) => {
    try {
      const assignedBranches = data.role === "branch_admin" ? data.assignedBranches || [] : [];
      if (user?._id) {
        const updateData = {
          email: data.email,
          name: data.name,
          role: data.role,
          isActive: data.isActive,
          assignedBranches,
        };
        await updateMutation.mutateAsync({ id: user._id, data: updateData });
        toast({
          title: "Success",
          description: "User updated successfully",
        });
      } else {
        if (!data.password) {
          toast({
            variant: "destructive",
            title: "Error",
            description: "Password is required for new users",
          });
          return;
        }
        const createData = {
          email: data.email,
          name: data.name,
          password: data.password,
          role: data.role,
          ...(data.role === "branch_admin" ? { assignedBranches } : {}),
        };
        await createMutation.mutateAsync(createData);
        toast({
          title: "Success",
          description: "User created successfully",
        });
      }
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to save user",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>{user ? "Edit User" : "Create User"}</DialogTitle>
          <DialogDescription>
            {user ? "Update the user details below." : "Add a new user to the system."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                {...register("name", { required: "Name is required" })}
                className={errors.name ? "border-destructive" : ""}
                disabled={isLoading}
              />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">
                Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                {...register("email", { required: "Email is required" })}
                className={errors.email ? "border-destructive" : ""}
                disabled={isLoading}
              />
              {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
            </div>
            {!user && (
              <div className="grid gap-2">
                <Label htmlFor="password">
                  Password <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="password"
                  type="password"
                  {...register("password", { required: !user && "Password is required" })}
                  className={errors.password ? "border-destructive" : ""}
                  disabled={isLoading}
                />
                {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
              </div>
            )}
            <div className="grid gap-2">
              <Label htmlFor="role">
                Role <span className="text-destructive">*</span>
              </Label>
              <select
                id="role"
                {...register("role", { required: "Role is required" })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                disabled={isLoading}
              >
                <option value="super_admin">Super Admin</option>
                <option value="branch_admin">Branch Admin</option>
              </select>
              {errors.role && <p className="text-sm text-destructive">{errors.role.message}</p>}
            </div>
          {role === "branch_admin" && (
            <div className="grid gap-2">
              <Label>
                Assigned Branches <span className="text-destructive">*</span>
              </Label>
              <div className="rounded-md border border-dashed border-border p-3 space-y-3">
                <Controller
                  name="assignedBranches"
                  control={control}
                  rules={{
                    validate: (value) => {
                      if (role === "branch_admin") {
                        return (value && value.length > 0) || "Select at least one branch";
                      }
                      return true;
                    },
                  }}
                  render={({ field }) => {
                    const selected = field.value || [];
                    const toggleBranch = (branchId: string, checked: boolean) => {
                      if (checked) {
                        if (!selected.includes(branchId)) {
                          field.onChange([...selected, branchId]);
                        }
                      } else {
                        field.onChange(selected.filter((id: string) => id !== branchId));
                      }
                    };

                    return (
                      <div className="space-y-2">
                        {branchesData?.data?.length ? (
                          branchesData.data.map((branch) => {
                            const checked = selected.includes(branch._id);
                            return (
                              <div key={branch._id} className="flex items-start gap-2">
                                <Checkbox
                                  id={`branch-${branch._id}`}
                                  checked={checked}
                                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                                    toggleBranch(branch._id, event.target.checked)
                                  }
                                  disabled={isLoading || isBranchesLoading}
                                />
                                <Label
                                  htmlFor={`branch-${branch._id}`}
                                  className="cursor-pointer leading-tight"
                                >
                                  <span className="font-medium">{branch.name}</span>
                                  {branch.address && (
                                    <span className="block text-xs text-muted-foreground">
                                      {branch.address}
                                    </span>
                                  )}
                                </Label>
                              </div>
                            );
                          })
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            {isBranchesLoading ? "Loading branches..." : "No branches available"}
                          </p>
                        )}
                      </div>
                    );
                  }}
                />
              </div>
              {errors.assignedBranches && (
                <p className="text-sm text-destructive">{errors.assignedBranches.message as string}</p>
              )}
            </div>
          )}
            {user && (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isActive"
                  checked={isActive}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setValue("isActive", e.target.checked)}
                  disabled={isLoading}
                />
                <Label htmlFor="isActive" className="cursor-pointer">
                  Active
                </Label>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : user ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}




