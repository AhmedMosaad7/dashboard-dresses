/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { useCreateDiscount, useUpdateDiscount } from "@/lib/api/hooks/discounts.hooks";
import { IDiscount, DiscountType, DiscountApplyTo } from "@/types/discount.type";
import { Checkbox } from "@/components/ui/checkbox";
import { useCategories } from "@/lib/api/hooks/categories.hooks";
import { useBranches } from "@/lib/api/hooks/branches.hooks";

interface DiscountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  discount?: IDiscount | null;
  onSuccess?: () => void;
}

interface DiscountFormData {
  type: DiscountType;
  value: number;
  applyTo: DiscountApplyTo;
  targetId: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

// Utility to try to safely parse number field
const safeParseNumber = (val: unknown): number | null => {
  const parsed = typeof val === 'number'
    ? val
    : typeof val === 'string'
      ? Number(val)
      : NaN;
  return isNaN(parsed) ? null : parsed;
};

export function DiscountDialog({ open, onOpenChange, discount, onSuccess }: DiscountDialogProps) {
  const { toast } = useToast();
  const createMutation = useCreateDiscount();
  const updateMutation = useUpdateDiscount();
  const { data: categoriesData } = useCategories({ page: 1, limit: 100 });
  const { data: branchesData } = useBranches({ page: 1, limit: 100 });
  
  const { register, handleSubmit, formState: { errors }, reset, setValue, watch, setError, clearErrors } = useForm<DiscountFormData>({
    defaultValues: {
      type: discount?.type || "percentage",
      value: discount?.value || 0,
      applyTo: discount?.applyTo || "all",
      targetId: discount?.targetId || "",
      startDate: discount?.startDate ? new Date(discount.startDate).toISOString().split('T')[0] : "",
      endDate: discount?.endDate ? new Date(discount.endDate).toISOString().split('T')[0] : "",
      isActive: discount?.isActive ?? true,
    }
  });

  const isActive = watch("isActive");
  const applyTo = watch("applyTo");

  useEffect(() => {
    if (open) {
      reset({
        type: discount?.type || "percentage",
        value: discount?.value || 0,
        applyTo: discount?.applyTo || "all",
        targetId: discount?.targetId || "",
        startDate: discount?.startDate ? new Date(discount.startDate).toISOString().split('T')[0] : "",
        endDate: discount?.endDate ? new Date(discount.endDate).toISOString().split('T')[0] : "",
        isActive: discount?.isActive ?? true,
      });
      clearErrors();
    }
  }, [open, discount, reset, clearErrors]);

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const onSubmit = async (data: DiscountFormData) => {
    // Extra validation before send
    const parsedValue = safeParseNumber(data.value);
    if (parsedValue === null) {
      setError("value", {
        type: "manual",
        message: "Invalid input: expected number, received string"
      });
      toast({
        variant: "destructive",
        title: "Validation failed",
        description: "Invalid input: expected number, received string for value",
      });
      return;
    }
    try {
      const discountData = {
        type: data.type,
        value: parsedValue,
        applyTo: data.applyTo,
        targetId: data.applyTo !== "all" ? data.targetId : undefined,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        ...(discount && { isActive: data.isActive }),
      };

      if (discount?._id) {
        await updateMutation.mutateAsync({ id: discount._id, data: discountData });
        toast({
          title: "Success",
          description: "Discount updated successfully",
        });
      } else {
        await createMutation.mutateAsync(discountData);
        toast({
          title: "Success",
          description: "Discount created successfully",
        });
      }
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      // Check for specific validation backend error structure
      if (
        error &&
        typeof error === "object" &&
        error.error &&
        error.error.code === "VALIDATION_ERROR" &&
        Array.isArray(error.error.details)
      ) {
        const firstDetail = error.error.details[0];
        if (firstDetail && firstDetail.path === "value") {
          setError("value", {
            type: "manual",
            message: firstDetail.message || "Invalid input for value"
          });
        }
        toast({
          variant: "destructive",
          title: error.error.message || "Validation failed",
          description: firstDetail?.message || "Validation error",
        });
        return;
      }

      toast({
        variant: "destructive",
        title: "Error",
        description: error?.message || "Failed to save discount",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>{discount ? "Edit Discount" : "Create Discount"}</DialogTitle>
          <DialogDescription>
            {discount ? "Update the discount details below." : "Add a new discount promotion."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="type">
                  Type <span className="text-destructive">*</span>
                </Label>
                <select
                  id="type"
                  {...register("type", { required: "Type is required" })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  disabled={isLoading}
                >
                  <option value="percentage">Percentage</option>
                  <option value="fixed">Fixed Amount</option>
                </select>
                {errors.type && (
                  <p className="text-sm text-destructive">{errors.type.message}</p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="value">
                  Value <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="value"
                  type="number"
                  step="0.01"
                  {...register("value", { 
                    required: "Value is required",
                    min: { value: 0, message: "Value must be positive" },
                    // Custom validation to catch string to number issues early
                    validate: value => {
                      if (typeof value === "string" && (value as string).trim() === "") {
                        return "Value is required";
                      }
                      // NaN check if user types an invalid value in the input
                      const n = typeof value === "number" ? value : Number(value);
                      if (isNaN(n)) {
                        return "Invalid input: expected number, received string";
                      }
                      return true;
                    }
                  })}
                  className={errors.value ? "border-destructive" : ""}
                  disabled={isLoading}
                />
                {errors.value && (
                  <p className="text-sm text-destructive">{errors.value.message}</p>
                )}
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="applyTo">
                Apply To <span className="text-destructive">*</span>
              </Label>
              <select
                id="applyTo"
                {...register("applyTo", { required: "Apply to is required" })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                disabled={isLoading}
              >
                <option value="all">All Dresses</option>
                <option value="category">Specific Category</option>
                <option value="branch">Specific Branch</option>
              </select>
              {errors.applyTo && (
                <p className="text-sm text-destructive">{errors.applyTo.message}</p>
              )}
            </div>

            {applyTo === "category" && (
              <div className="grid gap-2">
                <Label htmlFor="targetId">
                  Category <span className="text-destructive">*</span>
                </Label>
                <select
                  id="targetId"
                  {...register("targetId", { required: applyTo === "category" ? "Category is required" : false })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  disabled={isLoading}
                >
                  <option value="">Select Category</option>
                  {categoriesData?.data.map((cat) => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
                {errors.targetId && (
                  <p className="text-sm text-destructive">{errors.targetId.message}</p>
                )}
              </div>
            )}

            {applyTo === "branch" && (
              <div className="grid gap-2">
                <Label htmlFor="targetId">
                  Branch <span className="text-destructive">*</span>
                </Label>
                <select
                  id="targetId"
                  {...register("targetId", { required: applyTo === "branch" ? "Branch is required" : false })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  disabled={isLoading}
                >
                  <option value="">Select Branch</option>
                  {branchesData?.data.map((branch) => (
                    <option key={branch._id} value={branch._id}>{branch.name}</option>
                  ))}
                </select>
                {errors.targetId && (
                  <p className="text-sm text-destructive">{errors.targetId.message}</p>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="startDate">
                  Start Date <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="startDate"
                  type="date"
                  {...register("startDate", { required: "Start date is required" })}
                  className={errors.startDate ? "border-destructive" : ""}
                  disabled={isLoading}
                />
                {errors.startDate && (
                  <p className="text-sm text-destructive">{errors.startDate.message}</p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="endDate">
                  End Date <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="endDate"
                  type="date"
                  {...register("endDate", { required: "End date is required" })}
                  className={errors.endDate ? "border-destructive" : ""}
                  disabled={isLoading}
                />
                {errors.endDate && (
                  <p className="text-sm text-destructive">{errors.endDate.message}</p>
                )}
              </div>
            </div>

            {discount && (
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
              {isLoading ? "Saving..." : discount ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
