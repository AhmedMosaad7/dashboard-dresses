/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { useRental, useUpdateRental } from "@/lib/api/hooks/rentals.hooks";
import { Textarea } from "@/components/ui/textarea";
import { useCustomers } from "@/lib/api/hooks/customers.hooks";
import { useDresses } from "@/lib/api/hooks/dresses.hooks";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { LoadingSpinner } from "@/components/loading-spinner";
import Image from "next/image";
import { CustomerDialog } from "@/components/customer-dialog";

interface RentalFormData {
  customer: string;
  dress: string;
  startDate: string;
  endDate: string;
  deposit: number | string;
  rentPrice: number | string;
  notes: string;
}

export default function EditRentalPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { toast } = useToast();
  const { data: rentalData, isLoading: isRentalLoading } = useRental(id);
  const updateMutation = useUpdateRental();
  // Customer search + debounce
  const [customerSearch, setCustomerSearch] = useState("");
  const [debouncedCustomerSearch, setDebouncedCustomerSearch] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebouncedCustomerSearch(customerSearch), 300);
    return () => clearTimeout(t);
  }, [customerSearch]);
  const { data: customersData } = useCustomers({ page: 1, limit: 100, search: debouncedCustomerSearch || undefined });
  // Dresses search + debounce
  const [dressSearch, setDressSearch] = useState("");
  const [debouncedDressSearch, setDebouncedDressSearch] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebouncedDressSearch(dressSearch), 300);
    return () => clearTimeout(t);
  }, [dressSearch]);
  const { data: dressesData } = useDresses({ page: 1, limit: 100, search: debouncedDressSearch || undefined });
  const dressOptions = useMemo(() => dressesData?.data ?? [], [dressesData]);
  const [createCustomerOpen, setCreateCustomerOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [selectedDressId, setSelectedDressId] = useState<string>("");
  const initializedRef = useRef(false);
  
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm<RentalFormData>({
    defaultValues: {
      customer: "",
      dress: "",
      startDate: "",
      endDate: "",
      deposit: "",
      rentPrice: "",
      notes: "",
    }
  });

  useEffect(() => {
    if (initializedRef.current) return; // only initialize once
    if (rentalData?.data && customersData?.data && dressesData?.data) {
      const rental = rentalData.data;
      const newValues = {
        customer: typeof rental.customer === "object" ? (rental.customer as any)._id : (rental.customer as any) || "",
        dress: typeof rental.dress === "object" ? (rental.dress as any)._id : (rental.dress as any) || "",
        startDate: rental.startDate ? new Date(rental.startDate).toISOString().split('T')[0] : "",
        endDate: rental.endDate ? new Date(rental.endDate).toISOString().split('T')[0] : "",
        deposit: rental.deposit ?? "",
        rentPrice: rental.rentPrice ?? "",
        notes: rental.notes || "",
      };
      reset(newValues);
      // Defer state updates to next tick to avoid synchronous setState warning
      setTimeout(() => {
        if (newValues.customer) setSelectedCustomerId(newValues.customer);
        if (newValues.dress) setSelectedDressId(newValues.dress);
        initializedRef.current = true;
      }, 0);
    }
  }, [rentalData, customersData, dressesData, reset]);

  const isLoading = updateMutation.isPending || isRentalLoading;

  const onSubmit = async (data: RentalFormData) => {
    const depositNumber = typeof data.deposit === "string" ? parseFloat(data.deposit) : data.deposit;
    const rentPriceNumber = typeof data.rentPrice === "string" ? parseFloat(data.rentPrice) : data.rentPrice;

    let depositError = "";
    let rentPriceError = "";

    if (data.deposit === "" || isNaN(depositNumber)) {
      depositError = "Deposit is required and must be a valid number";
    }

    if (data.rentPrice !== "" && isNaN(rentPriceNumber)) {
      rentPriceError = "Rent price must be a valid number";
    }

    // deposit must not exceed rent price if rent price is set
    if (!depositError && !isNaN(rentPriceNumber as number) && depositNumber > (rentPriceNumber as number)) {
      depositError = "Deposit cannot be greater than rent price";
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
      const payload = {
        customer: data.customer,
        dress: data.dress,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        deposit: depositNumber,
        rentPrice: rentPriceNumber || 0,
        notes: data.notes,
      };

      await updateMutation.mutateAsync({ id, data: payload });
      toast({
        title: "Success",
        description: "Rental updated successfully",
      });
      router.push(`/rentals/${id}`);
    } catch (error: any) {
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
          description: error.message || "Failed to update rental",
        });
      }
    }
  };

  if (isRentalLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <Link href={`/rentals/${id}`}>
          <Button variant="ghost" size="sm" className="w-full sm:w-auto">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-hot to-brand-lavender bg-clip-text text-transparent">
            Edit Rental
          </h1>
          <p className="text-muted-foreground mt-1">
            Update rental information
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-card rounded-lg border p-6 space-y-4">
          <h2 className="text-lg font-semibold">Rental Information</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Customer picker with backend search + create */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="customer">Customer <span className="text-destructive">*</span></Label>
              <div className="flex gap-2">
                <Input
                  id="customer"
                  placeholder="Search customers..."
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  disabled={isLoading}
                />
                <Button type="button" variant="outline" onClick={() => setCreateCustomerOpen(true)} disabled={isLoading}>
                  New
                </Button>
              </div>
              <div className="max-h-80 md:h-80 overflow-y-auto p-1 mt-1">
                {customersData?.data?.length ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {customersData.data.map((c) => {
                      const selected = selectedCustomerId === c._id;
                      return (
                        <button
                          key={c._id}
                          type="button"
                          onClick={() => {
                            setSelectedCustomerId(c._id);
                            setValue("customer", c._id, { shouldValidate: true });
                          }}
                          className={`text-left rounded-lg border px-3 py-3 transition ${selected ? "border-primary ring-2 ring-primary ring-offset-2" : "hover:border-primary/50"}`}
                        >
                          <p className="text-sm font-semibold truncate">{c.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">{c.phone}</p>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    {customerSearch ? "No customers match your search." : "No customers found."}
                  </p>
                )}
              </div>
              <input type="hidden" {...register("customer", { required: "Customer is required" })} />
              {errors.customer && <p className="text-sm text-destructive">{errors.customer.message}</p>}
            </div>
            {/* Dress picker as image cards with backend search + debounce */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="dress">Dress <span className="text-destructive">*</span></Label>
              <Input
                id="dress"
                placeholder="Search dresses..."
                value={dressSearch}
                onChange={(e) => setDressSearch(e.target.value)}
                disabled={isLoading}
              />
              <div className="max-h-80 md:h-80 overflow-y-auto p-1 mt-1">
                {dressOptions.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {dressOptions.map((dress) => {
                      const primaryPhoto = dress.photos && dress.photos.length > 0 ? dress.photos[0] : "/placeholder-dress.jpg";
                      const selected = selectedDressId === dress._id;
                      return (
                        <button
                          key={dress._id}
                          type="button"
                          onClick={() => {
                            setSelectedDressId(dress._id);
                            setValue("dress", dress._id, { shouldValidate: true });
                          }}
                          className={`text-left rounded-lg border overflow-hidden transition ${selected ? "border-primary ring-2 ring-primary ring-offset-2" : "hover:border-primary/50"}`}
                        >
                          <div className="relative aspect-square">
                            <Image src={primaryPhoto} alt={dress.name} fill className="object-cover" />
                          </div>
                          <div className="p-2">
                            <p className="text-sm font-medium truncate">{dress.name}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    {dressSearch ? "No dresses match your search." : "No dresses available."}
                  </p>
                )}
              </div>
              <input id="dressHidden" type="hidden" {...register("dress", { required: "Dress is required" })} />
              {errors.dress && <p className="text-sm text-destructive">{errors.dress.message}</p>}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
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

          <div className="grid md:grid-cols-2 gap-4">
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

        <div className="flex gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push(`/rentals/${id}`)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="bg-gradient-to-r from-brand-hot to-primary">
            {isLoading ? "Updating..." : "Update Rental"}
          </Button>
        </div>
      </form>
      <CustomerDialog
        open={createCustomerOpen}
        onOpenChange={setCreateCustomerOpen}
        onSuccess={() => {
          setCreateCustomerOpen(false);
          setCustomerSearch("");
        }}
      />
    </div>
  );
}

