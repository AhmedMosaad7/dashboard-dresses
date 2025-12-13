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
import { IDress, CreateDressDTO, UpdateDressDTO } from "@/types/dress.type";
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
  categories: string[];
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
      categories: Array.isArray(dress?.categories) 
        ? dress.categories.map((c: any) => typeof c === 'object' ? c._id : c).filter(Boolean)
        : [],
      branch: dress?.branch?._id || "",
      color: dress?.color || "",
      size: dress?.size || "",
      rentalPrice: dress?.rentalPrice ?? "",
      costPrice: dress?.costPrice ?? "",
      isAvailable: dress?.isAvailable ?? true,
    }
  });

  const isAvailable = watch("isAvailable");
  const selectedCategories = watch("categories");

  useEffect(() => {
    if (open) {
      reset({
        name: dress?.name || "",
        description: dress?.description || "",
        dressOwner: dress?.dressOwner || "",
        categories: Array.isArray((dress as any)?.categories) 
          ? (dress as any).categories.map((c: any) => typeof c === 'object' ? c._id : c).filter(Boolean)
          : [],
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
    // Make sure rental price is a number
    const rentalPriceNumber = typeof data.rentalPrice === "string" ? parseFloat(data.rentalPrice) : data.rentalPrice;

    // Cost price is optional
    let costPriceNumber: number | undefined = undefined;
    if (data.costPrice !== "" && data.costPrice !== undefined) {
      costPriceNumber = typeof data.costPrice === "string" ? parseFloat(data.costPrice) : data.costPrice;
      if (isNaN(costPriceNumber)) {
        costPriceNumber = undefined;
      }
    }

    if (isNaN(rentalPriceNumber)) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Rental price must be a valid number.",
      });
      return;
    }

    // Validate at least one category is selected
    if (!data.categories || data.categories.length === 0) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "At least one category is required.",
      });
      return;
    }

    // Prepare submission object with correct types
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { costPrice: _, ...restData } = data;
    const payload = dress?._id 
      ? ({
          ...restData,
          categories: data.categories.filter(Boolean),
          rentalPrice: rentalPriceNumber,
          ...(costPriceNumber !== undefined && { costPrice: costPriceNumber }),
        } as UpdateDressDTO)
      : ({
          ...restData,
          code: typeof data.code === 'string' ? parseInt(data.code, 10) : data.code,
          categories: data.categories.filter(Boolean),
          rentalPrice: rentalPriceNumber,
          ...(costPriceNumber !== undefined && { costPrice: costPriceNumber }),
        } as CreateDressDTO);

    try {
      if (dress?._id) {
        await updateMutation.mutateAsync({ id: dress._id, data: payload as UpdateDressDTO });
        toast({
          title: "Success",
          description: "Dress updated successfully",
        });
      } else {
        await createMutation.mutateAsync(payload as CreateDressDTO);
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

            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label>
                  Categories <span className="text-destructive">*</span>
                </Label>
                <div className="flex flex-wrap gap-2 p-2 border rounded-md min-h-[40px] bg-background">
                  {selectedCategories?.length > 0 ? (
                    selectedCategories.map((catId) => {
                      const cat = categoriesData?.data.find(c => c._id === catId);
                      return cat ? (
                        <span
                          key={catId}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary/10 text-primary rounded text-xs"
                        >
                          {cat.name}
                          <button
                            type="button"
                            onClick={() => setValue("categories", selectedCategories.filter(id => id !== catId))}
                            className="hover:bg-primary/20 rounded-full"
                          >
                            ×
                          </button>
                        </span>
                      ) : null;
                    })
                  ) : (
                    <span className="text-muted-foreground text-sm">Select categories...</span>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1 max-h-32 overflow-y-auto">
                  {categoriesData?.data.map((cat) => {
                    const isSelected = selectedCategories?.includes(cat._id);
                    return (
                      <button
                        key={cat._id}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setValue("categories", selectedCategories.filter(id => id !== cat._id));
                          } else {
                            setValue("categories", [...(selectedCategories || []), cat._id]);
                          }
                        }}
                        className={`p-1.5 text-xs rounded border transition-all ${
                          isSelected 
                            ? 'border-primary bg-primary/10 text-primary' 
                            : 'border-border hover:border-primary/50'
                        }`}
                        disabled={isLoading}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
                {errors.categories && (
                  <p className="text-sm text-destructive">{errors.categories.message}</p>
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
                  Cost Price <span className="text-muted-foreground text-xs">(optional)</span>
                </Label>
                <Input
                  id="costPrice"
                  type="number"
                  step="0.01"
                  placeholder="Leave empty if not applicable"
                  {...register("costPrice", { 
                    min: { value: 0, message: "Price must be positive" },
                    validate: value => {
                      if (value === "" || value === undefined) return true;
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






