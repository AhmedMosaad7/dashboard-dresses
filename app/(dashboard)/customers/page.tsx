"use client";

import { useState } from "react";
import { useCustomers, useDeleteCustomer } from "@/lib/api/hooks/customers.hooks";
import { DataTable, Column } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Edit, Trash2, Eye } from "lucide-react";
import { ICustomer } from "@/types/customer.type";
import { useSession } from "@/lib/hooks/useSession";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";
import { CustomerDialog } from "@/components/customer-dialog";
import { useDebounce } from "@/lib/hooks/use-debounce";
import SearchInput from "@/components/ui/search";
import { Role } from "@/types";
import Link from "next/link";

export default function CustomersPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<ICustomer | null>(null);
  const { data, isLoading } = useCustomers({ page, limit, search: debouncedSearch });
  const deleteCustomerMutation = useDeleteCustomer();
  const { toast } = useToast();
  const { data: session } = useSession();
  const userRole = session?.user?.role;

  const canCreate = hasPermission(userRole as Role, PERMISSIONS.CUSTOMERS_CREATE);
  const canUpdate = hasPermission(userRole as Role, PERMISSIONS.CUSTOMERS_UPDATE);
  const canDelete = hasPermission(userRole as Role, PERMISSIONS.CUSTOMERS_DELETE);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this customer?")) return;

    try {
      await deleteCustomerMutation.mutateAsync(id);
      toast({
        title: "Success",
        description: "Customer deleted successfully",
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to delete customer";
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    }
  };

  const columns: Column<ICustomer>[] = [
    {
      key: "name",
      label: "Name",
      render: (customer) => <div className="font-medium">{customer.name}</div>,
    },
    {
      key: "nationalId",
      label: "National ID",
      hideOnMobile: true,
    },
    {
      key: "phone",
      label: "Phone",
    },
    {
      key: "address",
      label: "Address",
      hideOnMobile: true,
      render: (customer) => customer.address || "-",
    },
    {
      key: "actions",
      label: "Actions",
      render: (customer: ICustomer) => (
        <div className="flex items-center gap-2">
          <Link href={`/customers/${customer._id}`}>
            <Button variant="ghost" size="sm">
              <Eye className="h-4 w-4" />
            </Button>
          </Link>

          {canUpdate && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditingCustomer(customer);
                setDialogOpen(true);
              }}
            >
              <Edit className="h-4 w-4" />
            </Button>
          )}
          {canDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDelete(customer._id)}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
  },
];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-hot to-brand-lavender bg-clip-text text-transparent">
            Customers
          </h1>
          <p className="text-muted-foreground mt-1">Manage your customers</p>
        </div>
        {canCreate && (
          <Button
            className="bg-gradient-to-r from-brand-hot to-primary"
            onClick={() => {
              setEditingCustomer(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Customer
          </Button>
        )}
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
        placeholder="Search customers..."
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
        onLimitChange={(val) => { setLimit(val); setPage(1); }}
        total={data?.pagination?.total || 0}
        hasNext={data?.pagination?.hasNext}
        hasPrev={data?.pagination?.hasPrev}
        isLoading={isLoading || deleteCustomerMutation.isPending}
        emptyMessage="No customers found"
        mobileCardRender={(customer) => (
          <div className="space-y-2">
            <h3 className="font-semibold">{customer.name}</h3>
            <p className="text-sm text-muted-foreground">{customer.phone}</p>
            {customer.nationalId && (
              <p className="text-xs text-muted-foreground">ID: {customer.nationalId}</p>
            )}
          </div>
        )}
      />

      <CustomerDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        customer={editingCustomer}
        onSuccess={() => {
          setEditingCustomer(null);
        }}
      />
    </div>
  );
}

