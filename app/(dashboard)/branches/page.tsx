"use client";

import { useState } from "react";
import { useBranches, useDeleteBranch } from "@/lib/api/hooks/branches.hooks";
import { DataTable, Column } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Edit, Trash2 } from "lucide-react";
import { IBranch } from "@/types/branch.type";
import { useSession } from "@/lib/hooks/useSession";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";
import { BranchDialog } from "@/components/branch-dialog";
import { useDebounce } from "@/lib/hooks/use-debounce";
import SearchInput from "@/components/ui/search";
import { Role } from "@/types";
import { Badge } from "@/components/ui/badge";
export default function BranchesPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<IBranch | null>(null);
  const { data, isLoading } = useBranches({ page, limit, search: debouncedSearch });
  const deleteBranchMutation = useDeleteBranch();
  const { toast } = useToast();
  const { data: session } = useSession();
  const userRole = session?.user?.role;
  const canCreate = hasPermission(userRole as Role, PERMISSIONS.BRANCHES_CREATE);
  const canUpdate = hasPermission(userRole as Role, PERMISSIONS.BRANCHES_UPDATE);
  const canDelete = hasPermission(userRole as Role, PERMISSIONS.BRANCHES_DELETE);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this branch?")) return;

    try {
      await deleteBranchMutation.mutateAsync(id);
      toast({
        title: "Success",
        description: "Branch deleted successfully",
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to delete branch";
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    }
  };

  const columns: Column<IBranch>[] = [
    {
      key: "name",
      label: "Name",
      render: (branch) => <div className="font-medium">{branch.name}</div>,
    },
    {
      key: "address",
      label: "Address",
      hideOnMobile: true,
    },
    {
      key: "phone",
      label: "Phone",
    },
    {
      key: "isActive",
      label: "Status",
      hideOnMobile: true,
      render: (branch) => (
        <Badge variant={branch.isActive ? "default" : "secondary"}>
          {branch.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    ...(canUpdate || canDelete
      ? [
    {
      key: "actions",
      label: "Actions",
      render: (branch: IBranch) => (
        <div className="flex items-center gap-2">
          {canUpdate && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditingBranch(branch);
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
              onClick={() => handleDelete(branch._id)}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    }]: []),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-hot to-brand-lavender bg-clip-text text-transparent">
            Branches
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage branch locations
          </p>
        </div>
        {canCreate && (
          <Button
            className="bg-gradient-to-r from-brand-hot to-primary"
            onClick={() => {
              setEditingBranch(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Branch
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
        placeholder="Search branches..."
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
        isLoading={isLoading || deleteBranchMutation.isPending}
        emptyMessage="No branches found"
        mobileCardRender={(branch) => (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{branch.name}</h3>
              <Badge variant={branch.isActive ? "default" : "secondary"}>
                {branch.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{branch.phone}</p>
            {branch.address && (
              <p className="text-xs text-muted-foreground">{branch.address}</p>
            )}
          </div>
        )}
      />

      <BranchDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        branch={editingBranch}
        onSuccess={() => {
          setEditingBranch(null);
        }}
      />
    </div>
  );
} 




