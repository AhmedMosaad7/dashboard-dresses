/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useRental, useCancelRental, useCompleteRental, useAcceptRental, useUpdateRental } from "@/lib/api/hooks/rentals.hooks";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { ArrowLeft, Calendar, User, Package, CreditCard, CheckCircle, XCircle, Edit } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "@/lib/hooks/useSession";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";
import { Role } from "@/types";
import { LoadingSpinner } from "@/components/loading-spinner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input as TextInput } from "@/components/ui/input";
import { useState } from "react";
import { Currency } from "@/lib/utils";

export default function RentalDetailsPage() {
  const params = useParams();
  const id = params.id as string;
  const { toast } = useToast();
  const { data: rentalData, isLoading } = useRental(id);
  const cancelMutation = useCancelRental();
  const completeMutation = useCompleteRental();
  const acceptMutation = useAcceptRental();
  const updateMutation = useUpdateRental();
  const { data: session } = useSession();
  const userRole = session?.user?.role;

  const [priceDialogOpen, setPriceDialogOpen] = useState(false);
  const [priceDialogMode, setPriceDialogMode] = useState<"accept" | "complete">("accept");
  const [remainingPriceInput, setRemainingPriceInput] = useState<string>("0");

  const canUpdate = hasPermission(userRole as Role, PERMISSIONS.RENTALS_UPDATE);
  const canAccept = hasPermission(userRole as Role, PERMISSIONS.RENTALS_ACCEPT);
  const canCancel = hasPermission(userRole as Role, PERMISSIONS.RENTALS_CANCEL);
  const canComplete = hasPermission(userRole as Role, PERMISSIONS.RENTALS_COMPLETE);

  const handleCancel = async () => {
    if (!confirm("Are you sure you want to cancel this rental?")) return;

    try {
      await cancelMutation.mutateAsync(id);
      toast({ title: "Success", description: "Rental cancelled successfully" });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to cancel rental";
      toast({ variant: "destructive", title: "Error", description: errorMessage });
    }
  };

  const openAccept = () => {
    if (!rentalData?.data) return;
    setPriceDialogMode("accept");
    setRemainingPriceInput(String(rentalData.data.remainingPrice ?? 0));
    setPriceDialogOpen(true);
  };

  const openComplete = () => {
    if (!rentalData?.data) return;
    setPriceDialogMode("complete");
    setRemainingPriceInput(String(rentalData.data.remainingPrice ?? 0));
    setPriceDialogOpen(true);
  };

  const confirmPrice = async () => {
    const valueNum = parseFloat(remainingPriceInput || "0");
    try {
      await updateMutation.mutateAsync({ id, data: { remainingPrice: isNaN(valueNum) ? 0 : valueNum } as any });
      if (priceDialogMode === "accept") {
        await acceptMutation.mutateAsync(id);
        toast({ title: "Success", description: "Rental accepted successfully" });
      } else {
        await completeMutation.mutateAsync(id);
        toast({ title: "Success", description: "Rental completed successfully" });
      }
      setPriceDialogOpen(false);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Operation failed";
      toast({ variant: "destructive", title: "Error", description: errorMessage });
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "pending":
        return "outline";
      case "active":
        return "default";
      case "completed":
        return "secondary";
      case "cancelled":
        return "destructive";
      default:
        return "outline";
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!rentalData?.data) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Rental not found</p>
      </div>
    );
  }

  const rental: any = rentalData.data;
  const dress = rental.dress;
  const customer = rental.customer;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4">
          <Link href="/rentals">
            <Button variant="ghost" size="sm" className="w-full sm:w-auto">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-brand-hot to-brand-lavender bg-clip-text text-transparent">
              Rental Details
            </h1>
            <p className="text-muted-foreground mt-1">
              Rental #{rental._id.slice(-8).toUpperCase()}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
          {canAccept && rental.status === "pending" && (
            <Button
              variant="default"
              onClick={openAccept}
              disabled={acceptMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Accept
            </Button>
          )}
          {canUpdate && (rental.status === "pending" || rental.status === "active") && (
            <Link href={`/rentals/${id}/edit`}>
              <Button variant="outline" className="w-full sm:w-auto">
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </Link>
          )}
          {canComplete && rental.status === "active" && (
            <Button
              variant="default"
              onClick={openComplete}
              disabled={completeMutation.isPending}
              className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Complete
            </Button>
          )}
          {canCancel && (rental.status === "pending" || rental.status === "active") && (
            <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={cancelMutation.isPending}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Cancel
            </Button>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-card rounded-lg border p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold">Dress Information</h2>
              </div>
              <Badge variant={getStatusVariant(rental.status)}>
                {rental.status}
              </Badge>
            </div>

            {dress && typeof dress === "object" && (
              <div className="flex gap-4">
                {dress.photos && dress.photos[0] && (
                  <div className="relative w-32 h-32 rounded-lg overflow-hidden border">
                    <Image
                      src={dress.photos[0]}
                      alt={dress.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="flex-1 space-y-2">
                  <Link href={`/dresses/${dress._id}`} className="text-lg font-semibold hover:underline">
                    {dress.name}
                  </Link>
                  <p className="text-sm text-muted-foreground">{dress.description}</p>
                  <div className="flex gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Color:</span> {dress.color}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Size:</span> {dress.size}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-card rounded-lg border p-6 space-y-4">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold">Customer Information</h2>
            </div>

            {customer && typeof customer === "object" && (
              <div className="space-y-2">
                <Link href={`/customers/${customer._id}`} className="text-lg font-semibold hover:underline">
                  {customer.name}
                </Link>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Phone:</span> {customer.phone}
                  </div>
                  <div>
                    <span className="text-muted-foreground">National ID:</span> {customer.nationalId}
                  </div>
                </div>
                <div className="text-sm">
                  <span className="text-muted-foreground">Address:</span> {customer.address}
                </div>
              </div>
            )}
          </div>

          <div className="bg-card rounded-lg border p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold">Rental Period</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Start Date</p>
                <p className="mt-1 text-lg font-medium">
                  {new Date(rental.startDate).toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">End Date</p>
                <p className="mt-1 text-lg font-medium">
                  {new Date(rental.endDate).toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground">Duration</p>
              <p className="mt-1 text-lg font-medium">
                {Math.ceil((new Date(rental.endDate).getTime() - new Date(rental.startDate).getTime()) / (1000 * 60 * 60 * 24))} days
              </p>
            </div>
          </div>

          {rental.notes && (
            <div className="bg-card rounded-lg border p-6 space-y-4">
              <h2 className="text-xl font-semibold">Notes</h2>
              <p className="text-muted-foreground">{rental.notes}</p>
            </div>
          )}
        </div>

        <div className="md:col-span-1">
          <div className="bg-card rounded-lg border p-6 space-y-4 sticky top-6">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold">Payment Summary</h2>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-muted-foreground">Rent Price</p>
                <p className="font-medium">{Currency()}{(rental.rentPrice || 0).toFixed(2)}</p>
              </div>

              <div className="flex justify-between items-center">
                <p className="text-muted-foreground">Deposit</p>
                <p className="font-medium">{Currency()}{(rental.deposit || 0).toFixed(2)}</p>
              </div>

              <div className="flex justify-between items-center">
                <p className="text-muted-foreground">Remaining</p>
                <p className="font-medium">{Currency()}{(rental.remainingPrice || 0).toFixed(2)}</p>
              </div>

              <div className="pt-4 border-t">
                <div className="flex justify-between items-center">
                  <p className="text-lg font-semibold">Total</p>
                  <p className="text-2xl font-bold text-primary">
                   {Currency()}{((rental.rentPrice || 0) + (rental.deposit || 0)).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t text-sm text-muted-foreground">
              <p>Created: {new Date(rental.createdAt).toLocaleDateString()}</p>
              {rental.updatedAt && (
                <p>Last updated: {new Date(rental.updatedAt).toLocaleDateString()}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={priceDialogOpen} onOpenChange={setPriceDialogOpen}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>{priceDialogMode === "accept" ? "Accept Rental" : "Complete Rental"}</DialogTitle>
            <DialogDescription>
              {priceDialogMode === "accept"
                ? "Adjust remaining price before accepting the rental."
                : "Adjust remaining price before completing the rental."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2 py-2">
            <label htmlFor="remainingPrice" className="text-sm font-medium">Remaining Price</label>
            <TextInput
              id="remainingPrice"
              type="number"
              step="0.01"
              value={remainingPriceInput}
              onChange={(e) => setRemainingPriceInput(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPriceDialogOpen(false)}>Cancel</Button>
            <Button onClick={confirmPrice} className="bg-gradient-to-r from-brand-hot to-primary">
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

