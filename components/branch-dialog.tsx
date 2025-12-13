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
  latitude: string;
  longitude: string;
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
      latitude: branch?.latitude?.toString() || "",
      longitude: branch?.longitude?.toString() || "",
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
        latitude: branch?.latitude?.toString() || "",
        longitude: branch?.longitude?.toString() || "",
      });
    }
  }, [open, branch, reset]);

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const onSubmit = async (data: BranchFormData) => {
    // Convert lat/lng to numbers if provided
    const payload: any = {
      name: data.name,
      address: data.address,
      phone: data.phone,
      isActive: data.isActive,
    };

    if (data.latitude && data.latitude.trim() !== "") {
      const lat = parseFloat(data.latitude);
      if (!isNaN(lat) && lat >= -90 && lat <= 90) {
        payload.latitude = lat;
      }
    }

    if (data.longitude && data.longitude.trim() !== "") {
      const lng = parseFloat(data.longitude);
      if (!isNaN(lng) && lng >= -180 && lng <= 180) {
        payload.longitude = lng;
      }
    }

    try {
      if (branch?._id) {
        await updateMutation.mutateAsync({ id: branch._id, data: payload });
        toast({
          title: "Success",
          description: "Branch updated successfully",
        });
      } else {
        await createMutation.mutateAsync(payload);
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
      <DialogContent className="sm:max-w-[500px]">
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
            {/* Location Coordinates */}
            <div className="border-t pt-4 mt-2">
              <p className="text-sm font-medium mb-3">Location Coordinates <span className="text-muted-foreground font-normal">(optional)</span></p>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="latitude">Latitude</Label>
                  <Input
                    id="latitude"
                    type="number"
                    step="any"
                    placeholder="e.g. 30.0444"
                    {...register("latitude", {
                      validate: (value) => {
                        if (!value || value.trim() === "") return true;
                        const num = parseFloat(value);
                        if (isNaN(num)) return "Must be a valid number";
                        if (num < -90 || num > 90) return "Must be between -90 and 90";
                        return true;
                      }
                    })}
                    className={errors.latitude ? "border-destructive" : ""}
                    disabled={isLoading}
                  />
                  {errors.latitude && (
                    <p className="text-sm text-destructive">{errors.latitude.message}</p>
                  )}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="longitude">Longitude</Label>
                  <Input
                    id="longitude"
                    type="number"
                    step="any"
                    placeholder="e.g. 31.2357"
                    {...register("longitude", {
                      validate: (value) => {
                        if (!value || value.trim() === "") return true;
                        const num = parseFloat(value);
                        if (isNaN(num)) return "Must be a valid number";
                        if (num < -180 || num > 180) return "Must be between -180 and 180";
                        return true;
                      }
                    })}
                    className={errors.longitude ? "border-destructive" : ""}
                    disabled={isLoading}
                  />
                  {errors.longitude && (
                    <p className="text-sm text-destructive">{errors.longitude.message}</p>
                  )}
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                You can get coordinates from Google Maps by right-clicking on a location.
              </p>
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






