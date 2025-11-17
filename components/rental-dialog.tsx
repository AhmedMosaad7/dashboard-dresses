/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { useCreateRental, useUpdateRental } from "@/lib/api/hooks/rentals.hooks";
import { IRental } from "@/types/rental.type";
import { Textarea } from "@/components/ui/textarea";
import { useCustomers } from "@/lib/api/hooks/customers.hooks";
import { useDresses } from "@/lib/api/hooks/dresses.hooks";

interface RentalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rental?: IRental | null;
  onSuccess?: () => void;
}

// Change: allow deposit and rentPrice to be string | number so we can sanitize before submitting.
interface RentalFormData {
  customer: string;
  dress: string;
  startDate: string;
  endDate: string;
  deposit: number | string;
  rentPrice: number | string;
  notes: string;
}

export function RentalDialog({ open, onOpenChange, rental, onSuccess }: RentalDialogProps) {
  const { toast } = useToast();
  const createMutation = useCreateRental();
  const updateMutation = useUpdateRental();
  const { data: customersData } = useCustomers({ page: 1, limit: 100 });
  const { data: dressesData } = useDresses({ page: 1, limit: 100 });
  
  const { register, handleSubmit, formState: { errors }, reset } = useForm<RentalFormData>({
    defaultValues: {
      customer: rental?.customer?._id || "",
      dress: rental?.dress?._id || "",
      startDate: rental?.startDate ? new Date(rental.startDate).toISOString().split('T')[0] : "",
      endDate: rental?.endDate ? new Date(rental.endDate).toISOString().split('T')[0] : "",
      deposit: rental?.deposit ?? "",
      rentPrice: rental?.rentPrice ?? "",
      notes: rental?.notes || "",
    }
  });

  useEffect(() => {
    if (open) {
      reset({
        customer: rental?.customer?._id || "",
        dress: rental?.dress?._id || "",
        startDate: rental?.startDate ? new Date(rental.startDate).toISOString().split('T')[0] : "",
        endDate: rental?.endDate ? new Date(rental.endDate).toISOString().split('T')[0] : "",
        deposit: rental?.deposit ?? "",
        rentPrice: rental?.rentPrice ?? "",
        notes: rental?.notes || "",
      });
    }
  }, [open, rental, reset]);

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const onSubmit = async (data: RentalFormData) => {
    // Convert deposit and rentPrice from string to number and validate them before sending to API
    const depositNumber = typeof data.deposit === "string" ? parseFloat(data.deposit) : data.deposit;
    const rentPriceNumber = typeof data.rentPrice === "string" ? parseFloat(data.rentPrice) : data.rentPrice;

    // Validation: check for NaN or not a number
    let depositError = "";
    let rentPriceError = "";

    if (data.deposit === "" || isNaN(depositNumber)) {
      depositError = "Deposit is required and must be a valid number";
    }

    // RentPrice is not strictly required, but if provided, must be a valid number >= 0
    if (data.rentPrice !== "" && isNaN(rentPriceNumber)) {
      rentPriceError = "Rent price must be a valid number";
    }

    if (depositError || rentPriceError) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: (
          <>
            {depositError && <div>{depositError}</div>}
            {rentPriceError && <div>{rentPriceError}</div>}
          </>
        )
      });
      return;
    }

    try {
      const rentalData = {
        customer: data.customer,
        dress: data.dress,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        deposit: depositNumber,
        rentPrice: rentPriceNumber || 0,
        notes: data.notes,
      };

      if (rental?._id) {
        await updateMutation.mutateAsync({ id: rental._id, data: rentalData });
        toast({
          title: "Success",
          description: "Rental updated successfully",
        });
      } else {
        await createMutation.mutateAsync(rentalData);
        toast({
          title: "Success",
          description: "Rental created successfully",
        });
      }
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      // Custom error handling for validation error shape
      if (
        error &&
        error.error &&
        error.error.code === "VALIDATION_ERROR" &&
        Array.isArray(error.error.details)
      ) {
        toast({
          variant: "destructive",
          title: "Validation Error",
          description: (
            <ul className="list-disc list-inside">
              {error.error.details.map((detail: any, idx: number) => (
                <li key={idx}>
                  {detail.path}: {detail.message}
                </li>
              ))}
            </ul>
          ),
        });
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: error.message || "Failed to save rental",
        });
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>{rental ? "Edit Rental" : "Create Rental"}</DialogTitle>
          <DialogDescription>
            {rental ? "Update the rental details below." : "Create a new dress rental."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="customer">
                  Customer <span className="text-destructive">*</span>
                </Label>
                <select
                  id="customer"
                  {...register("customer", { required: "Customer is required" })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  disabled={isLoading}
                >
                  <option value="">Select Customer</option>
                  {customersData?.data.map((customer) => (
                    <option key={customer._id} value={customer._id}>{customer.name}</option>
                  ))}
                </select>
                {errors.customer && <p className="text-sm text-destructive">{errors.customer.message}</p>}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="dress">
                  Dress <span className="text-destructive">*</span>
                </Label>
                <select
                  id="dress"
                  {...register("dress", { required: "Dress is required" })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  disabled={isLoading}
                >
                  <option value="">Select Dress</option>
                  {dressesData?.data.filter(d => d.isAvailable).map((dress) => (
                    <option key={dress._id} value={dress._id}>{dress.name}</option>
                  ))}
                </select>
                {errors.dress && <p className="text-sm text-destructive">{errors.dress.message}</p>}
              </div>
            </div>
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
                {errors.startDate && <p className="text-sm text-destructive">{errors.startDate.message}</p>}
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
                {errors.endDate && <p className="text-sm text-destructive">{errors.endDate.message}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="deposit">
                  Deposit <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="deposit"
                  type="number"
                  step="0.01"
                  {...register("deposit", { 
                    required: "Deposit is required",
                    min: { value: 0, message: "Deposit must be a positive value" },
                    validate: value => {
                      // Provide better error message for string input
                      if (typeof value === "string" && value.trim() === "") {
                        return "Deposit is required and must be a valid number";
                      }
                      const number = typeof value === "string" ? parseFloat(value) : value;
                      return isNaN(number) ? "Deposit must be a valid number" : true;
                    }
                  })}
                  className={errors.deposit ? "border-destructive" : ""}
                  disabled={isLoading}
                />
                {errors.deposit && <p className="text-sm text-destructive">{errors.deposit.message}</p>}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="rentPrice">
                  Rent Price
                </Label>
                <Input
                  id="rentPrice"
                  type="number"
                  step="0.01"
                  {...register("rentPrice", { 
                    min: { value: 0, message: "Rent Price must be positive" },
                    validate: value => {
                      if (value === "" || value === undefined) return true; // not required
                      const number = typeof value === "string" ? parseFloat(value) : value;
                      return isNaN(number) ? "Rent price must be a valid number" : true;
                    }
                  })}
                  className={errors.rentPrice ? "border-destructive" : ""}
                  disabled={isLoading}
                />
                {errors.rentPrice && <p className="text-sm text-destructive">{errors.rentPrice.message}</p>}
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                {...register("notes")}
                disabled={isLoading}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : rental ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}


