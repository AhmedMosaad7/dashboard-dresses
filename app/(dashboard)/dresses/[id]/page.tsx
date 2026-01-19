/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useDress, useDeleteDress } from "@/lib/api/hooks/dresses.hooks";
import { useRentals } from "@/lib/api/hooks/rentals.hooks";
import { DataTable, Column } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { ArrowLeft, Edit, Trash2, Calendar, Eye, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import Image from "next/image";
import { IRental } from "@/types/rental.type";
import { useSession } from "@/lib/hooks/useSession";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";
import { ICategory, Role } from "@/types";
import { LoadingSpinner } from "@/components/loading-spinner";
import { Currency } from "@/lib/utils";

export default function DressDetailsPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { toast } = useToast();
  const { data: dressData, isLoading: isDressLoading } = useDress(id);
  const { data: rentalsData, isLoading: isRentalsLoading } = useRentals({ dressId: id, page: 1, limit: 10 });
  const deleteMutation = useDeleteDress();
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const { data: session } = useSession();
  const userRole = session?.user?.role;

  const canUpdate = hasPermission(userRole as Role, PERMISSIONS.DRESSES_UPDATE);
  const canDelete = hasPermission(userRole as Role, PERMISSIONS.DRESSES_DELETE);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this dress?")) return;

    try {
      await deleteMutation.mutateAsync(id);
      toast({
        title: "Success",
        description: "Dress deleted successfully",
      });
      router.push("/dresses");
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to delete dress";
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    }
  };

  const rentalColumns: Column<IRental>[] = [
    {
      key: "customer",
      label: "Customer",
      render: (rental: IRental) => (
        <Link href={`/customers/${rental.customer?._id || rental.customer}`} className="font-medium hover:underline">
          {typeof rental.customer === "object" ? rental.customer.name : "N/A"}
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
      render: (rental: IRental) => {
        const statusVariant = rental.status === "active" ? "default" : rental.status === "completed" ? "secondary" : "outline";
        return <Badge variant={statusVariant}>{rental.status}</Badge>;
      },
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

  if (isDressLoading) {
    return <LoadingSpinner />;
  }

  if (!dressData?.data) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Dress not found</p>
      </div>
    );
  }

  const dress = dressData.data;
  const photos = dress.photos || [];
  const effectivePrice =
    typeof dress.effectiveRentalPrice === "number"
      ? dress.effectiveRentalPrice
      : dress.rentalPrice;
  const hasDiscount =
    typeof dress.effectiveRentalPrice === "number" &&
    dress.effectiveRentalPrice < dress.rentalPrice;
  const relatedDresses =
    Array.isArray(dress.relatedDresses) && dress.relatedDresses.length > 0
      ? (dress.relatedDresses as any[])
      : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4">
          <Link href="/dresses">
            <Button variant="ghost" size="sm" className="w-full sm:w-auto">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-hot to-brand-lavender bg-clip-text text-transparent">
              {dress.name}
            </h1>
            <p className="text-muted-foreground mt-1"># {dress.code}</p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
          {canUpdate && (
            <Link href={`/dresses/${id}/edit`}>
              <Button variant="outline" className="w-full sm:w-auto">
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </Link>
          )}
          {canDelete && (
            <Button
              variant="destructive"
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

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-6">
          {photos.length > 0 ? (
            <div className="space-y-4">
              <div className="relative aspect-square rounded-lg overflow-hidden border">
                <Image
                  src={photos[currentPhotoIndex]}
                  alt={dress.name}
                  fill
                  className="object-cover"
                />
              </div>
              {photos.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {photos.map((photo, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentPhotoIndex(index)}
                      className={`relative aspect-square rounded border-2 overflow-hidden ${
                        currentPhotoIndex === index ? "border-primary" : "border-transparent"
                      }`}
                    >
                      <Image
                        src={photo}
                        alt={`${dress.name} ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="aspect-square rounded-lg border flex items-center justify-center bg-muted">
              <p className="text-muted-foreground">No photos available</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-card rounded-lg border p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Details</h2>
              <Badge variant={dress.isAvailable ? "default" : "secondary"}>
                {dress.isAvailable ? "Available" : "Unavailable"}
              </Badge>
            </div>

            <div className="grid gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Description</p>
                <p className="mt-1">{dress.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Owner</p>
                  <p className="mt-1 font-medium">{dress.dressOwner}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Categories</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {Array.isArray(dress.categories) && dress.categories.length > 0 ? (
                      dress.categories.map((cat: ICategory, index: number) => (
                        <Badge key={index} variant="secondary">
                          {typeof cat === "object" ? cat.name : cat}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-muted-foreground">No categories</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Color</p>
                  <p className="mt-1 font-medium">{dress.color}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Size</p>
                  <p className="mt-1 font-medium">{dress.size}</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Branch</p>
                <p className="mt-1 font-medium">
                  {typeof dress.branch === "object" ? (dress.branch as any).name : dress.branch}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg border p-6 space-y-4">
            <h2 className="text-xl font-semibold">Pricing</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Rental Price</p>
                <div className="mt-1 flex items-baseline gap-2">
                  {hasDiscount && (
                    <span className="text-lg font-medium text-muted-foreground line-through">
                      {Currency()}{dress.rentalPrice.toFixed(2)}
                    </span>
                  )}
                  <span className="text-2xl font-bold text-primary">
                    {Currency()}{effectivePrice.toFixed(2)}
                  </span>
                  {hasDiscount && (
                    <Badge variant="secondary" className="uppercase">
                      Discount
                    </Badge>
                  )}
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Cost Price</p>
                <p className="mt-1 text-2xl font-bold">
                  {dress.costPrice !== undefined && dress.costPrice !== null 
                    ? `${Currency()}${dress.costPrice.toFixed(2)}` 
                    : <span className="text-muted-foreground text-lg">Not set</span>
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {relatedDresses.length > 0 && (
        <Card className="border">
          <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Related Dresses</CardTitle>
              <p className="text-sm text-muted-foreground">
                Guests who rent this dress also consider these options.
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {relatedDresses.map((related) => {
                const relatedId = typeof related === "object" ? related._id : related;
                const relatedName = typeof related === "object" ? related.name : "View Dress";
                const relatedPhotos =
                  typeof related === "object" ? related.photos ?? [] : [];

                return (
                  <Link
                    key={relatedId}
                    href={`/dresses/${relatedId}`}
                    className="group block rounded-lg border bg-card hover:border-primary/60 hover:shadow-lg transition"
                  >
                    <div className="relative h-44 overflow-hidden rounded-t-lg border-b">
                      {relatedPhotos.length > 0 ? (
                        <Image
                          src={relatedPhotos[0]}
                          alt={relatedName}
                          fill
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-muted text-sm text-muted-foreground">
                          No photo available
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between px-4 py-3">
                      <span className="font-semibold">{relatedName}</span>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="bg-card rounded-lg border p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold">Rental History</h2>
        </div>

        <DataTable
          data={rentalsData?.data || []}
          columns={rentalColumns}
          page={1}
          totalPages={rentalsData?.pagination?.totalPages || 1}
          onPageChange={() => {}}
          limit={10}
          onLimitChange={() => {}}
          total={rentalsData?.pagination?.total || 0}
          hasNext={rentalsData?.pagination?.hasNext}
          hasPrev={rentalsData?.pagination?.hasPrev}
          isLoading={isRentalsLoading}
          emptyMessage="No rental history"
          mobileCardRender={(rental: IRental) => (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-semibold">
                  {typeof rental.customer === "object" ? rental.customer.name : "N/A"}
                </p>
                <Badge variant={rental.status === "active" ? "default" : "secondary"}>
                  {rental.status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {new Date(rental.startDate).toLocaleDateString()} - {new Date(rental.endDate).toLocaleDateString()}
              </p>
            </div>
          )}
        />
      </div>
    </div>
  );
}

