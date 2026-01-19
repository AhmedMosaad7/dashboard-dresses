/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useRentals, useCancelRental, useCompleteRental, useAcceptRental, useUpdateRental } from "@/lib/api/hooks/rentals.hooks";
import { DataTable, Column } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Edit, XCircle, CheckCircle, Eye } from "lucide-react";
import { IRental } from "@/types/rental.type";
import { useSession } from "@/lib/hooks/useSession";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";
import SearchInput from "@/components/ui/search";
import { Role } from "@/types";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input as TextInput } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Currency } from "@/lib/utils";

export default function RentalsPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const { data, isLoading } = useRentals({
    page,
    limit,
    status: statusFilter || undefined,
  });
  const cancelRentalMutation = useCancelRental();
  const completeRentalMutation = useCompleteRental();
  const acceptRentalMutation = useAcceptRental();
  const updateRentalMutation = useUpdateRental();
  const { toast } = useToast();
  const { data: session } = useSession();
  const userRole = session?.user?.role;

  const [priceDialogOpen, setPriceDialogOpen] = useState(false);
  const [priceDialogMode, setPriceDialogMode] = useState<"accept" | "complete">("accept");
  const [targetRental, setTargetRental] = useState<IRental | null>(null);
  const [remainingPriceInput, setRemainingPriceInput] = useState<string>("");

  const openRemainingDialog = (rental: IRental, mode: "accept" | "complete") => {
    setTargetRental(rental);
    setPriceDialogMode(mode);
    setRemainingPriceInput(String(rental.remainingPrice ?? 0));
    setPriceDialogOpen(true);
  };

  const confirmRemainingDialog = async () => {
    if (!targetRental) return;
    const valueNum = parseFloat(remainingPriceInput || "0");
    try {
      // Update remainingPrice first
      await updateRentalMutation.mutateAsync({ id: targetRental._id, data: { remainingPrice: isNaN(valueNum) ? 0 : valueNum } as any });
      if (priceDialogMode === "accept") {
        await acceptRentalMutation.mutateAsync(targetRental._id);
        toast({ title: "Success", description: "Rental accepted successfully" });
      } else {
        await completeRentalMutation.mutateAsync(targetRental._id);
        toast({ title: "Success", description: "Rental completed successfully" });
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Operation failed";
      toast({ variant: "destructive", title: "Error", description: message });
    } finally {
      setPriceDialogOpen(false);
      setTargetRental(null);
    }
  };

  const canCreate = hasPermission(userRole as Role, PERMISSIONS.RENTALS_CREATE);
  const canUpdate = hasPermission(userRole as Role, PERMISSIONS.RENTALS_UPDATE);
  const canCancel = hasPermission(userRole as Role, PERMISSIONS.RENTALS_CANCEL);
  const canComplete = hasPermission(userRole as Role, PERMISSIONS.RENTALS_COMPLETE);

  const handleCancel = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this rental?")) return;

    try {
      await cancelRentalMutation.mutateAsync(id);
      toast({
        title: "Success",
        description: "Rental cancelled successfully",
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to cancel rental";
      toast({ variant: "destructive", title: "Error", description: errorMessage });
    }
  };

  const handleAction = (rental: IRental) => {
    if (rental.status === "pending") {
      openRemainingDialog(rental, "accept");
    } else {
      openRemainingDialog(rental, "complete");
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

  const columns: Column<IRental>[] = [
    {
      key: "customer",
      label: "Customer",
      render: (rental:IRental) => (
        <Link href={`/customers/${rental.customer?._id || rental.customer}`} className="font-medium">
          {typeof rental.customer === "object" ? rental.customer.name : "N/A"}
        </Link>
      ),
    },
    {
      key: "dress",
      label: "Dress",
      render: (rental:IRental) => (
        <Link href={`/dresses/${rental.dress?._id || rental.dress}`} className="font-medium">
          {typeof rental.dress === "object" ? rental.dress.name : "N/A"}
        </Link>
      ),
      hideOnMobile: true,
    },
    {
      key: "startDate",
      label: "Start Date",
      render: (rental:IRental) => new Date(rental.startDate).toLocaleDateString(),
      hideOnMobile: true,
    },
    {
      key: "endDate",
      label: "End Date",
      render: (rental:IRental) => new Date(rental.endDate).toLocaleDateString(),
    },
    {
      key: "rentPrice",
      label: "Price",
      render: (rental:IRental) => `${Currency()}${(rental.rentPrice || 0).toFixed(2)}`,
      hideOnMobile: true,
    },
    {
      key: "deposit",
      label: "Deposit",
      render: (rental:IRental) => `${Currency()}${(rental.deposit || 0).toFixed(2)}`,
      hideOnMobile: true,
    },
    {
      key: "remainingPrice",
      label: "Remaining Price",
      render: (rental:IRental) => `${Currency()}${(rental.remainingPrice || 0).toFixed(2)}`,
      hideOnMobile: true,
    },
    {
      key: "status",
      label: "Status",
      render: (rental:IRental) => (
        <Badge variant={getStatusVariant(rental.status)}>
          {rental.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (rental: IRental) => (
        <div className="flex items-center gap-2">
          <Link href={`/rentals/${rental._id}`}>
            <Button variant="ghost" size="sm">
              <Eye className="h-4 w-4" />
            </Button>
          </Link>
          {canUpdate && (rental.status === "active" || rental.status === "pending") && (
            <Link href={`/rentals/${rental._id}/edit`}>
              <Button variant="ghost" size="sm">
                <Edit className="h-4 w-4" />
              </Button>
            </Link>
          )}
          {canComplete && (rental.status === "active" || rental.status === "pending") && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleAction(rental)}
              className="text-green-600 hover:text-green-700"
            >
              <CheckCircle className="h-4 w-4" />
            </Button>
          )}
          {canCancel && (rental.status === "active" || rental.status === "pending") && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleCancel(rental._id)}
              className="text-destructive hover:text-destructive"
            >
              <XCircle className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-hot to-brand-lavender bg-clip-text text-transparent">
            Rentals
          </h1>
          <p className="text-muted-foreground mt-1">Manage dress rentals</p>
        </div>
        {canCreate && (
          <Link href="/rentals/new">
            <Button className="bg-gradient-to-r from-brand-hot to-primary w-full sm:w-auto">
            <Plus className="h-4 w-4 mr-2" />
              Create Rental
            </Button>
          </Link>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <SearchInput
            value={search}
            onChange={(value) => {
              if(value !== ''){
                setSearch(value);
                setPage(1);
              }else{
                setSearch('');
              }
            }}
            placeholder="Search rentals..."
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm sm:w-[180px]"
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <DataTable
        data={data?.data || []}
        columns={columns}
        page={page}
        totalPages={data?.pagination?.totalPages || 1}
        onPageChange={(newPage) => {
          setPage(newPage);
        }}
        limit={limit}
        onLimitChange={(val) => { setLimit(val); setPage(1); }}
        total={data?.pagination?.total || 0}
        hasNext={data?.pagination?.hasNext}
        hasPrev={data?.pagination?.hasPrev}
        isLoading={isLoading || cancelRentalMutation.isPending || completeRentalMutation.isPending}
        emptyMessage="No rentals found"
        mobileCardRender={(rental:IRental) => (
          <div className="space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold">
                  {typeof rental.customer === "object"
                    ? rental.customer.name
                    : "N/A"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {typeof rental.dress === "object"
                    ? rental.dress.name
                    : "N/A"}
                </p>
              </div>
              <Badge variant={getStatusVariant(rental.status)}>
                {rental.status}
              </Badge>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Price:</span>{" "}
              <span className="font-medium">{Currency()}{(rental.rentPrice || 0).toFixed(2)}</span>
            </div>
            <div className="text-xs text-muted-foreground">
              {new Date(rental.startDate).toLocaleDateString()} - {new Date(rental.endDate).toLocaleDateString()}
            </div>
          </div>
        )}
      />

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
            <Label htmlFor="remainingPrice">Remaining Price</Label>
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
            <Button onClick={confirmRemainingDialog} className="bg-gradient-to-r from-brand-hot to-primary">
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

