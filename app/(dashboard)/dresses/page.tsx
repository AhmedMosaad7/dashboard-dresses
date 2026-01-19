"use client";

import { useState, useEffect } from "react";
import { useDresses, useDeleteDress } from "@/lib/api/hooks/dresses.hooks";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Edit, Trash2, Eye } from "lucide-react";
import { useSession } from "@/lib/hooks/useSession";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";
import { useDebounce } from "@/lib/hooks/use-debounce";
import SearchInput from "@/components/ui/search";
import { IBranch, ICategory, IDress, Role } from "@/types";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import Image from "next/image";
import { LoadingSpinner } from "@/components/loading-spinner";
import { Pagination } from "@/components/pagination";
import { Currency } from "@/lib/utils";

export default function DressesPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [mounted, setMounted] = useState(false);
  const { data, isLoading } = useDresses({ page, limit, search: debouncedSearch });
  const deleteDressMutation = useDeleteDress();
  const { toast } = useToast();
  const { data: session } = useSession();
  
  // Prevent hydration mismatch - only check permissions after mount
  useEffect(() => {
    setTimeout(() => {
      setMounted(true);
    }, 0);
  }, []);

  const userRole = session?.user?.role;
  const canCreate = mounted && hasPermission(userRole as Role, PERMISSIONS.DRESSES_CREATE);
  const canUpdate = mounted && hasPermission(userRole as Role, PERMISSIONS.DRESSES_UPDATE);
  const canDelete = mounted && hasPermission(userRole as Role, PERMISSIONS.DRESSES_DELETE);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this dress?")) return;

    try {
      await deleteDressMutation.mutateAsync(id);
      toast({
        title: "Success",
        description: "Dress deleted successfully",
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to delete dress";
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    }
  };

  const dresses = data?.data || [];
  const pagination = data?.pagination;
  const total = pagination?.total || 0;
  const totalPages = pagination?.totalPages || 1;
  const hasNext = pagination?.hasNext;
  const hasPrev = pagination?.hasPrev;
  const isBusy = isLoading || deleteDressMutation.isPending;
  const goToPage = (page: number) => {
    setPage(page);
  };
  const onLimitChange = (limit: number) => {
    setLimit(limit);
    setPage(1);
  };
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div >
          <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-hot to-brand-lavender bg-clip-text text-transparent">
            Dresses
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your dress inventory
          </p>
        </div>
        <div className={canCreate ? "" : "invisible"}>
          <Link href="/dresses/new">
            <Button 
              className="bg-gradient-to-r from-brand-hot to-primary w-full sm:w-auto"
              disabled={!canCreate}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Dress
            </Button>
          </Link>
        </div>
      </div>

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
        placeholder="Search dresses..."
      />

      <div>
        {isLoading && dresses.length === 0 ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner />
          </div>
        ) : dresses.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed py-16 text-center text-muted-foreground">
            <p className="text-lg font-medium">No dresses found</p>
            <p className="text-sm">
              Try adjusting your search or add a new dress to your collection.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {dresses.map((dress) => {
              const primaryPhoto = dress.photos?.[0];
              // Handle multiple categories
              const categories = Array.isArray((dress as IDress).categories) 
                ? (dress as IDress).categories 
                : [];
              const branchName =
                typeof dress.branch === "object"
                  ? (dress.branch as IBranch).name
                  : dress.branch;
              const effectivePrice =
                typeof dress.effectiveRentalPrice === "number"
                  ? dress.effectiveRentalPrice
                  : dress.rentalPrice;
              const hasDiscount =
                typeof dress.effectiveRentalPrice === "number" &&
                dress.effectiveRentalPrice < dress.rentalPrice;

              return (
                <Card key={dress._id} className="flex h-full flex-col overflow-hidden">
                  <CardHeader className="p-0">
                    <div className="relative h-48 w-full overflow-hidden">
                      {primaryPhoto ? (
                        <Image
                          src={primaryPhoto}
                          alt={dress.name}
                          fill
                          className="object-cover transition duration-500 hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-muted text-sm text-muted-foreground">
                          No photo available
                        </div>
                      )}
                      <div className="absolute left-3 top-3">
                        <Badge variant={dress.isAvailable ? "default" : "secondary"}>
                          {dress.isAvailable ? "Available" : "Unavailable"}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-3 p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/dresses/${dress._id}`}
                          className="text-base font-semibold leading-tight hover:underline"
                        >
                          {dress.name}
                        </Link>
                        <p className="text-sm text-muted-foreground">
                          {dress.color} • {dress.size}
                        </p>
                      </div>
                      <div className="flex items-baseline gap-2 text-sm font-medium">
                        {hasDiscount && (
                          <span className="text-muted-foreground line-through">
                            {Currency()}{dress.rentalPrice.toFixed(2)}
                          </span>
                        )}
                        <span className="text-primary">{Currency()}{effectivePrice.toFixed(2)}</span>
                        {hasDiscount && (
                          <Badge variant="secondary" className="uppercase">
                            Discount
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="grid gap-2 text-sm text-muted-foreground">
                      <div className="flex justify-between gap-2">
                        <span>Owner</span>
                        <span className="font-medium text-foreground">{dress.dressOwner}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span>Categories</span>
                        <div className="flex flex-wrap gap-1 justify-end">
                          {categories.length > 0 ? (
                            categories.slice(0, 2).map((cat: ICategory, idx: number) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {typeof cat === 'object' ? cat.name : cat}
                              </Badge>
                            ))
                          ) : (
                            <span className="font-medium text-foreground">—</span>
                          )}
                          {categories.length > 2 && (
                            <Badge variant="outline" className="text-xs">+{categories.length - 2}</Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span>Branch</span>
                        <span className="font-medium text-foreground">{branchName || "—"}</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex items-center justify-between gap-2 border-t bg-muted/30 px-5 py-3">
                    <div className="text-sm text-muted-foreground">
                      Cost Price:{" "}
                      <span className="font-medium text-foreground">
                        {dress.costPrice !== undefined && dress.costPrice !== null 
                          ? `${Currency()}${dress.costPrice.toFixed(2)}` 
                          : "—"
                        }
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={`/dresses/${dress._id}`}>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <div className={canUpdate ? "" : "hidden"}>
                        <Link href={`/dresses/${dress._id}/edit`}>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                      <div className={canDelete ? "" : "hidden"}>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(dress._id)}
                          className="text-destructive hover:text-destructive"
                          disabled={isBusy}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>
      <Pagination page={page} totalPages={totalPages} total={total} limit={limit} onLimitChange={onLimitChange} goToPage={goToPage} canGoPrev={hasPrev ?? false} canGoNext={hasNext ?? false} />
    </div>
  );
}

