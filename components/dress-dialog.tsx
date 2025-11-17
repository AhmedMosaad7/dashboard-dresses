/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { useCreateDress, useUpdateDress } from "@/lib/api/hooks/dresses.hooks";
import { IDress } from "@/types/dress.type";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { useCategories } from "@/lib/api/hooks/categories.hooks";
import { useBranches } from "@/lib/api/hooks/branches.hooks";

interface DressDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dress?: IDress | null;
  onSuccess?: () => void;
}

interface DressFormData {
  name: string;
  code: number;
  description: string;
  dressOwner: string;
  category: string;
  branch: string;
  color: string;
  size: string;
  rentalPrice: number | string;
  costPrice: number | string;
  isAvailable: boolean;
}

export function DressDialog({ open, onOpenChange, dress, onSuccess }: DressDialogProps) {
  const { toast } = useToast();
  const createMutation = useCreateDress();
  const updateMutation = useUpdateDress();
  const { data: categoriesData } = useCategories({ page: 1, limit: 100 });
  const { data: branchesData } = useBranches({ page: 1, limit: 100 });
  
  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm<DressFormData>({
    defaultValues: {
      name: dress?.name || "",
      description: dress?.description || "",
      dressOwner: dress?.dressOwner || "",
      category: dress?.category?._id || "",
      branch: dress?.branch?._id || "",
      color: dress?.color || "",
      size: dress?.size || "",
      rentalPrice: dress?.rentalPrice ?? "",
      costPrice: dress?.costPrice ?? "",
      isAvailable: dress?.isAvailable ?? true,
    }
  });

  const isAvailable = watch("isAvailable");

  useEffect(() => {
    if (open) {
      reset({
        name: dress?.name || "",
        description: dress?.description || "",
        dressOwner: dress?.dressOwner || "",
        category: dress?.category?._id || "",
        branch: dress?.branch?._id || "",
        color: dress?.color || "",
        size: dress?.size || "",
        rentalPrice: dress?.rentalPrice ?? "",
        costPrice: dress?.costPrice ?? "",
        isAvailable: dress?.isAvailable ?? true,
      });
    }
  }, [open, dress, reset]);

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const onSubmit = async (data: DressFormData) => {
    // Make sure prices are numbers: convert from input string to number
    const rentalPriceNumber = typeof data.rentalPrice === "string" ? parseFloat(data.rentalPrice) : data.rentalPrice;
    const costPriceNumber = typeof data.costPrice === "string" ? parseFloat(data.costPrice) : data.costPrice;

    // Extra guard: if they're not valid numbers, set to 0 or handle error
    if (isNaN(rentalPriceNumber) || isNaN(costPriceNumber)) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Rental price and Cost price must be valid numbers.",
      });
      return;
    }

    // Prepare submission object with correct types
    const payload = {
      ...data,
      rentalPrice: rentalPriceNumber,
      costPrice: costPriceNumber,
    };

    try {
      if (dress?._id) {
        await updateMutation.mutateAsync({ id: dress._id, data: payload });
        toast({
          title: "Success",
          description: "Dress updated successfully",
        });
      } else {
        await createMutation.mutateAsync(payload);
        toast({
          title: "Success",
          description: "Dress created successfully",
        });
      }
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to save dress",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{dress ? "Edit Dress" : "Create Dress"}</DialogTitle>
          <DialogDescription>
            {dress ? "Update the dress details below." : "Add a new dress to your inventory."}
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
              <Label htmlFor="description">
                Description <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="description"
                {...register("description", { required: "Description is required" })}
                className={errors.description ? "border-destructive" : ""}
                disabled={isLoading}
              />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="category">
                  Category <span className="text-destructive">*</span>
                </Label>
                <select
                  id="category"
                  {...register("category", { required: "Category is required" })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  disabled={isLoading}
                >
                  <option value="">Select Category</option>
                  {categoriesData?.data.map((cat) => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
                {errors.category && (
                  <p className="text-sm text-destructive">{errors.category.message}</p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="branch">
                  Branch <span className="text-destructive">*</span>
                </Label>
                <select
                  id="branch"
                  {...register("branch", { required: "Branch is required" })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  disabled={isLoading}
                >
                  <option value="">Select Branch</option>
                  {branchesData?.data.map((branch) => (
                    <option key={branch._id} value={branch._id}>{branch.name}</option>
                  ))}
                </select>
                {errors.branch && (
                  <p className="text-sm text-destructive">{errors.branch.message}</p>
                )}
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="dressOwner">
                Owner <span className="text-destructive">*</span>
              </Label>
              <Input
                id="dressOwner"
                {...register("dressOwner", { required: "Owner is required" })}
                className={errors.dressOwner ? "border-destructive" : ""}
                disabled={isLoading}
              />
              {errors.dressOwner && (
                <p className="text-sm text-destructive">{errors.dressOwner.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="color">
                  Color <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="color"
                  {...register("color", { required: "Color is required" })}
                  className={errors.color ? "border-destructive" : ""}
                  disabled={isLoading}
                />
                {errors.color && (
                  <p className="text-sm text-destructive">{errors.color.message}</p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="size">
                  Size <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="size"
                  {...register("size", { required: "Size is required" })}
                  className={errors.size ? "border-destructive" : ""}
                  disabled={isLoading}
                />
                {errors.size && (
                  <p className="text-sm text-destructive">{errors.size.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="rentalPrice">
                  Rental Price <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="rentalPrice"
                  type="number"
                  step="0.01"
                  {...register("rentalPrice", { 
                    required: "Rental price is required",
                    min: { value: 0, message: "Price must be positive" },
                    validate: value => {
                      if (value === "") return "Rental price is required";
                      const number = typeof value === "string" ? parseFloat(value) : value;
                      return isNaN(number) ? "Must be a valid number" : true;
                    }
                  })}
                  className={errors.rentalPrice ? "border-destructive" : ""}
                  disabled={isLoading}
                />
                {errors.rentalPrice && (
                  <p className="text-sm text-destructive">{errors.rentalPrice.message}</p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="costPrice">
                  Cost Price <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="costPrice"
                  type="number"
                  step="0.01"
                  {...register("costPrice", { 
                    required: "Cost price is required",
                    min: { value: 0, message: "Price must be positive" },
                    validate: value => {
                      if (value === "") return "Cost price is required";
                      const number = typeof value === "string" ? parseFloat(value) : value;
                      return isNaN(number) ? "Must be a valid number" : true;
                    }
                  })}
                  className={errors.costPrice ? "border-destructive" : ""}
                  disabled={isLoading}
                />
                {errors.costPrice && (
                  <p className="text-sm text-destructive">{errors.costPrice.message}</p>
                )}
              </div>
            </div>

            {dress && (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isAvailable"
                  checked={isAvailable}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setValue("isAvailable", e.target.checked)}
                  disabled={isLoading}
                />
                <Label htmlFor="isAvailable" className="cursor-pointer">
                  Available for Rental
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
              {isLoading ? "Saving..." : dress ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}






