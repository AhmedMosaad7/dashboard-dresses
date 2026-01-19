/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useCustomer, useDeleteCustomer } from "@/lib/api/hooks/customers.hooks";
import { useRentals } from "@/lib/api/hooks/rentals.hooks";
import { DataTable, Column } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { ArrowLeft, Edit, Trash2, User, Calendar, Eye } from "lucide-react";
import Link from "next/link";
import { IRental } from "@/types/rental.type";
import { useSession } from "@/lib/hooks/useSession";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";
import { Role } from "@/types";
import { CustomerDialog } from "@/components/customer-dialog";
import { LoadingSpinner } from "@/components/loading-spinner";
import { Currency } from "@/lib/utils";

export default function CustomerDetailsPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { toast } = useToast();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const { data: customerData, isLoading: isCustomerLoading } = useCustomer(id);
  const { data: rentalsData, isLoading: isRentalsLoading } = useRentals({ customerId: id, page, limit });
  const deleteMutation = useDeleteCustomer();
  const { data: session } = useSession();
  const userRole = session?.user?.role;
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const canUpdate = hasPermission(userRole as Role, PERMISSIONS.CUSTOMERS_UPDATE);
  const canDelete = hasPermission(userRole as Role, PERMISSIONS.CUSTOMERS_DELETE);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this customer?")) return;

    try {
      await deleteMutation.mutateAsync(id);
      toast({
        title: "Success",
        description: "Customer deleted successfully",
      });
      router.push("/customers");
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to delete customer";
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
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

  const rentalColumns: Column<IRental>[] = [
    {
      key: "dress",
      label: "Dress",
      render: (rental: IRental) => (
        <Link href={`/dresses/${rental.dress?._id || rental.dress}`} className="font-medium hover:underline">
          {typeof rental.dress === "object" ? rental.dress.name : "N/A"}
        </Link>
      ),
    },
    {
      key: "startDate",
      label: "Start Date",
      render: (rental: IRental) => new Date(rental.startDate).toLocaleDateString(),
      hideOnMobile: true,
    },
    {
      key: "endDate",
      label: "End Date",
      render: (rental: IRental) => new Date(rental.endDate).toLocaleDateString(),
    },
    {
      key: "rentPrice",
      label: "Price",
      render: (rental: IRental) => `${Currency()}${(rental.rentPrice || 0).toFixed(2)}`,
      hideOnMobile: true,
    },
    {
      key: "status",
      label: "Status",
      render: (rental: IRental) => (
        <Badge variant={getStatusVariant(rental.status)}>
          {rental.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (rental) => (
        <Link href={`/rentals/${rental._id}`}>
          <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
        </Link>
      ),
    },
  ];

  if (isCustomerLoading) {
    return <LoadingSpinner />;
  }

  if (!customerData?.data) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Customer not found</p>
      </div>
    );
  }

  const customer = customerData.data;

  // Calculate stats
  const rentals = rentalsData?.data || [];
  const totalRentals = rentals.length;
  const activeRentals = rentals.filter(r => (r as any).status === "active").length;
  const completedRentals = rentals.filter(r => (r as any).status === "completed").length;
  const totalSpent = rentals.reduce((sum, r) => sum + ((r as any).rentPrice || 0), 0);

  return (
    <>
      <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4">
          <Link href="/customers">
            <Button variant="ghost" size="sm" className="w-full sm:w-auto">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-brand-hot to-brand-lavender bg-clip-text text-transparent">
              {customer.name}
            </h1>
            <p className="text-muted-foreground mt-1">Customer Details</p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
          {canUpdate && (
            <Button
              variant="outline"
              size="sm"
              className="w-full sm:w-auto"
              onClick={() => setEditDialogOpen(true)}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          )}
          {canDelete && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="w-full sm:w-auto"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </Button>
          )}
        </div>
      </div>

      <div className="lg:grid flex flex-col gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <div className="bg-card rounded-lg border p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold">Information</h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {[
                { label: "Name", value: customer.name },
                { label: "Phone", value: customer.phone },
                { label: "National ID", value: customer.nationalId },
                { label: "Address", value: customer.address },
              ].map((item) => (
                <div key={item.label} className="rounded-md bg-muted/40 p-4">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    {item.label}
                  </p>
                  <p className="mt-2 font-semibold break-words">{item.value || "—"}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card rounded-lg border p-6 space-y-4">
            <h2 className="text-xl font-semibold">Statistics</h2>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted-foreground">Total Rentals</p>
                <p className="text-2xl font-bold">{totalRentals}</p>
              </div>

              <div className="flex justify-between items-center">
                <p className="text-sm text-muted-foreground">Active Rentals</p>
                <Badge variant="default">{activeRentals}</Badge>
              </div>

              <div className="flex justify-between items-center">
                <p className="text-sm text-muted-foreground">Completed</p>
                <Badge variant="secondary">{completedRentals}</Badge>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground">Total Spent</p>
                <p className="mt-1 text-2xl font-bold text-primary">
                {Currency()}{totalSpent.toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-card rounded-lg border p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold">Rental History</h2>
            </div>

            <div className="w-full overflow-x-auto">
              <DataTable
                data={rentalsData?.data || []}
                columns={rentalColumns}
                page={page}
                totalPages={rentalsData?.pagination?.totalPages || 1}
                onPageChange={(newPage) => setPage(newPage)}
                limit={limit}
                onLimitChange={(newLimit) => {
                  setLimit(newLimit);
                  setPage(1);
                }}
                total={rentalsData?.pagination?.total || 0}
                hasNext={rentalsData?.pagination?.hasNext}
                hasPrev={rentalsData?.pagination?.hasPrev}
                isLoading={isRentalsLoading}
                emptyMessage="No rental history"
                mobileCardRender={(rental: IRental) => (
                  <div className="space-y-2 rounded-lg border p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-semibold">
                        {typeof rental.dress === "object" ? rental.dress.name : "N/A"}
                      </div>
                      <Badge variant={getStatusVariant(rental.status)}>
                        {rental.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {new Date(rental.startDate).toLocaleDateString()} &ndash;{" "}
                      {new Date(rental.endDate).toLocaleDateString()}
                    </p>
                    <p className="text-sm font-medium">{Currency()}{(rental.rentPrice || 0).toFixed(2)}</p>
                    <div className="pt-2">
                      <Link href={`/rentals/${rental._id}`}>
                        <Button variant="outline" size="sm" className="w-full">
                          View Rental
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              />
            </div>
          </div>
        </div>
      </div>
      </div>
      <CustomerDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        customer={customer}
      />
    </>
  );
}


