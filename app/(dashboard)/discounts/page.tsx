"use client";

import { useState, useEffect } from "react";
import { useDiscounts, useDeleteDiscount, useActivateDiscount, useDeactivateDiscount } from "@/lib/api/hooks/discounts.hooks";
import { DataTable, Column } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Edit, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { IDiscount } from "@/types/discount.type";
import { useSession } from "@/lib/hooks/useSession";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";
import { DiscountDialog } from "@/components/discount-dialog";
import { useDebounce } from "@/lib/hooks/use-debounce";
import SearchInput from "@/components/ui/search";
import { Role } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Currency } from "@/lib/utils";

export default function DiscountsPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<IDiscount | null>(null);
  const [mounted, setMounted] = useState(false);
  const { data, isLoading } = useDiscounts({ page, limit, search: debouncedSearch });
  const deleteDiscountMutation = useDeleteDiscount();
  const activateDiscountMutation = useActivateDiscount();
  const deactivateDiscountMutation = useDeactivateDiscount();
  const { toast } = useToast();
  const { data: session } = useSession();
  
  // Prevent hydration mismatch - only check permissions after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  const userRole = session?.user?.role;
  const canCreate = mounted && hasPermission(userRole as Role, PERMISSIONS.DISCOUNTS_CREATE);
  const canUpdate = mounted && hasPermission(userRole as Role, PERMISSIONS.DISCOUNTS_UPDATE);
  const canDelete = mounted && hasPermission(userRole as Role, PERMISSIONS.DISCOUNTS_DELETE);
  const canActivate = mounted && hasPermission(userRole as Role, PERMISSIONS.DISCOUNTS_ACTIVATE);
  const canDeactivate = mounted && hasPermission(userRole as Role, PERMISSIONS.DISCOUNTS_DEACTIVATE);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this discount?")) return;

    try {
      await deleteDiscountMutation.mutateAsync(id);
      toast({
        title: "Success",
        description: "Discount deleted successfully",
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to delete discount";
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    }
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      if (isActive) {
        await deactivateDiscountMutation.mutateAsync(id);
        toast({
          title: "Success",
          description: "Discount deactivated successfully",
        });
      } else {
        await activateDiscountMutation.mutateAsync(id);
        toast({
          title: "Success",
          description: "Discount activated successfully",
        });
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to toggle discount";
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    }
  };

  const columns: Column<IDiscount>[] = [
    {
      key: "type",
      label: "Type",
      render: (discount) => (
        <Badge variant="outline">
          {discount.type === "percentage" ? "Percentage" : "Fixed"}
        </Badge>
      ),
    },
    {
      key: "value",
      label: "Value",
      render: (discount) => 
        discount.type === "percentage" ? `${discount.value}%` : `${Currency()}${discount.value.toFixed(2)}`,
    },
    {
      key: "applyTo",
      label: "Apply To",
      hideOnMobile: true,
      render: (discount) => {
        const labels = { all: "All", category: "Category", branch: "Branch" };
        return labels[discount.applyTo] || discount.applyTo;
      },
    },
    {
      key: "startDate",
      label: "Start Date",
      render: (discount) => new Date(discount.startDate).toLocaleDateString(),
      hideOnMobile: true,
    },
    {
      key: "endDate",
      label: "End Date",
      render: (discount) => new Date(discount.endDate).toLocaleDateString(),
    },
    {
      key: "isActive",
      label: "Status",
      render: (discount) => (
        <Badge variant={discount.isActive ? "default" : "secondary"}>
          {discount.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    ...(canUpdate || canDelete
      ? [
    {
      key: "actions",
      label: "Actions",
      render: (discount: IDiscount) => (
        <div className="flex items-center gap-2">
          {canUpdate && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditingDiscount(discount);
                setDialogOpen(true);
              }}
            >
              <Edit className="h-4 w-4" />
            </Button>
          )}
          {(canActivate || canDeactivate) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleToggleActive(discount._id, discount.isActive)}
              className={discount.isActive ? "text-orange-600" : "text-green-600"}
            >
              {discount.isActive ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
            </Button>
          )}
          {canDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDelete(discount._id)}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ] : [])
];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-hot to-brand-lavender bg-clip-text text-transparent">
            Discounts
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage discount codes and promotions
          </p>
        </div>
        <div className={canCreate ? "" : "invisible"}>
          <Button
            className="bg-gradient-to-r from-brand-hot to-primary"
            onClick={() => {
              setEditingDiscount(null);
              setDialogOpen(true);
            }}
            disabled={!canCreate}
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Discount
          </Button>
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
        placeholder="Search discounts..."
      />

      <DataTable
        data={data?.data || []}
        columns={columns}
        page={page}
        totalPages={data?.pagination?.totalPages || 1}
        onPageChange={(newPage) => {
          setPage(newPage);
        }}
        limit={limit}
        onLimitChange={(val) => {
          setLimit(val);
          setPage(1);
        }}
        total={data?.pagination?.total || 0}
        hasNext={data?.pagination?.hasNext}
        hasPrev={data?.pagination?.hasPrev}
        isLoading={isLoading || deleteDiscountMutation.isPending || activateDiscountMutation.isPending || deactivateDiscountMutation.isPending}
        emptyMessage="No discounts found"
        mobileCardRender={(discount) => (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Badge variant="outline">
                {discount.type === "percentage" ? "Percentage" : "Fixed"}
              </Badge>
              <Badge variant={discount.isActive ? "default" : "secondary"}>
                {discount.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
            <div className="text-lg font-semibold">
              {discount.type === "percentage" ? `${discount.value}%` : `${Currency()}${discount.value.toFixed(2)}`}
            </div>
            <div className="text-sm text-muted-foreground">
              {new Date(discount.startDate).toLocaleDateString()} - {new Date(discount.endDate).toLocaleDateString()}
            </div>
          </div>
        )}
      />

      <DiscountDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        discount={editingDiscount}
        onSuccess={() => {
          setEditingDiscount(null);
        }}
      />
    </div>
  );
}
