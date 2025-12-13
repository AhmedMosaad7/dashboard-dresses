/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { useCreateCustomer, useUpdateCustomer } from "@/lib/api/hooks/customers.hooks";
import { ICustomer } from "@/types/customer.type";

interface CustomerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: ICustomer | null;
  onSuccess?: () => void;
}

interface CustomerFormData {
  name: string;
  phone: string;
  nationalId: string;
  address: string;
}

export function CustomerDialog({ open, onOpenChange, customer, onSuccess }: CustomerDialogProps) {
  const { toast } = useToast();
  const createMutation = useCreateCustomer();
  const updateMutation = useUpdateCustomer();
  const { register, handleSubmit, formState: { errors }, reset } = useForm<CustomerFormData>({
    defaultValues: {
      name: customer?.name || "",
      phone: customer?.phone || "",
      nationalId: customer?.nationalId || "",
      address: customer?.address || "",
    }
  });

  useEffect(() => {
    if (open) {
      reset({
        name: customer?.name || "",
        phone: customer?.phone || "",
        nationalId: customer?.nationalId || "",
        address: customer?.address || "",
      });
    }
  }, [open, customer, reset]);

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const onSubmit = async (data: CustomerFormData) => {
    try {
      if (customer?._id) {
        await updateMutation.mutateAsync({ id: customer._id, data });
        toast({
          title: "Success",
          description: "Customer updated successfully",
        });
      } else {
        await createMutation.mutateAsync(data);
        toast({
          title: "Success",
          description: "Customer created successfully",
        });
      }
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to save customer",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{customer ? "Edit Customer" : "Create Customer"}</DialogTitle>
          <DialogDescription>
            {customer ? "Update the customer details below." : "Add a new customer to your database."}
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
            <div className="grid gap-2">
              <Label htmlFor="nationalId">
                National ID <span className="text-destructive">*</span>
              </Label>
              <Input
                id="nationalId"
                {...register("nationalId", { required: "National ID is required" })}
                className={errors.nationalId ? "border-destructive" : ""}
                disabled={isLoading}
              />
              {errors.nationalId && (
                <p className="text-sm text-destructive">{errors.nationalId.message}</p>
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
              {isLoading ? "Saving..." : customer ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}






