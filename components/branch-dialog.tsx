/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {  useEffect } from "react";
import { useForm } from "react-hook-form";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { useCreateBranch, useUpdateBranch } from "@/lib/api/hooks/branches.hooks";
import { IBranch } from "@/types/branch.type";
import { Checkbox } from "@/components/ui/checkbox";

interface BranchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branch?: IBranch | null;
  onSuccess?: () => void;
}

interface BranchFormData {
  name: string;
  address: string;
  phone: string;
  isActive: boolean;
}

export function BranchDialog({ open, onOpenChange, branch, onSuccess }: BranchDialogProps) {
  const { toast } = useToast();
  const createMutation = useCreateBranch();
  const updateMutation = useUpdateBranch();
  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm<BranchFormData>({
    defaultValues: {
      name: branch?.name || "",
      address: branch?.address || "",
      phone: branch?.phone || "",
      isActive: branch?.isActive ?? true,
    }
  });

  const isActive = watch("isActive");

  useEffect(() => {
    if (open) {
      reset({
        name: branch?.name || "",
        address: branch?.address || "",
        phone: branch?.phone || "",
        isActive: branch?.isActive ?? true,
      });
    }
  }, [open, branch, reset]);

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const onSubmit = async (data: BranchFormData) => {
    try {
      if (branch?._id) {
        await updateMutation.mutateAsync({ id: branch._id, data });
        toast({
          title: "Success",
          description: "Branch updated successfully",
        });
      } else {
        await createMutation.mutateAsync(data);
        toast({
          title: "Success",
          description: "Branch created successfully",
        });
      }
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to save branch",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{branch ? "Edit Branch" : "Create Branch"}</DialogTitle>
          <DialogDescription>
            {branch ? "Update the branch details below." : "Add a new branch location."}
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
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="address">
                Address <span className="text-destructive">*</span>
              </Label>
              <Input
                id="address"
                {...register("address", { required: "Address is required" })}
                className={errors.address ? "border-destructive" : ""}
                disabled={isLoading}
              />
              {errors.address && (
                <p className="text-sm text-destructive">{errors.address.message}</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">
                Phone <span className="text-destructive">*</span>
              </Label>
              <Input
                id="phone"
                {...register("phone", { required: "Phone is required" })}
                className={errors.phone ? "border-destructive" : ""}
                disabled={isLoading}
              />
              {errors.phone && (
                <p className="text-sm text-destructive">{errors.phone.message}</p>
              )}
            </div>
            {branch && (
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
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : branch ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}






