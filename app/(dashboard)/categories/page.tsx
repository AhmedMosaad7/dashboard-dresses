"use client";

import { useState } from "react";
import { useCategories, useDeleteCategory } from "@/lib/api/hooks/categories.hooks";
import { DataTable, Column } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Edit, Trash2 } from "lucide-react";
import { ICategory } from "@/types/category.type";
import { useSession } from "@/lib/hooks/useSession";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";
import { CategoryDialog } from "@/components/category-dialog";
import { useDebounce } from "@/lib/hooks/use-debounce";
import SearchInput from "@/components/ui/search";
import { Role } from "@/types";

export default function CategoriesPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ICategory | null>(null);
  const { data, isLoading } = useCategories({ page, limit, search: debouncedSearch });
  const deleteCategoryMutation = useDeleteCategory();
  const { toast } = useToast();
  const { data: session } = useSession();
  const userRole = session?.user?.role;
  const canCreate = hasPermission(userRole as Role, PERMISSIONS.CATEGORIES_CREATE);
  const canUpdate = hasPermission(userRole as Role, PERMISSIONS.CATEGORIES_UPDATE);
  const canDelete = hasPermission(userRole as Role, PERMISSIONS.CATEGORIES_DELETE);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return;

    try {
      await deleteCategoryMutation.mutateAsync(id);
      toast({
        title: "Success",
        description: "Category deleted successfully",
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to delete category";
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    }
  };

  const columns: Column<ICategory>[] = [
    {
      key: "name",
      label: "Name",
      render: (category) => <div className="font-medium">{category.name}</div>,
    },
    {
      key: "description",
      label: "Description",
      hideOnMobile: true,
    },
    ...(canUpdate || canDelete
      ? [
          {
            key: "actions",
            label: "Actions",
            render: (category: ICategory) => (
              <div className="flex items-center gap-2">
                {canUpdate && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingCategory(category);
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
                    onClick={() => handleDelete(category._id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ),
          },
        ]
      : []
    ),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-hot to-brand-lavender bg-clip-text text-transparent">
            Categories
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage dress categories
          </p>
        </div>
        {/* {canCreate && ( */}
          <Button
            disabled={!canCreate}
            className="bg-gradient-to-r from-brand-hot to-primary"
            onClick={() => {
              setEditingCategory(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Category
          </Button>
        {/* )} */}
      </div>

      <SearchInput
        value={search}
        onChange={(value) => {
          if(value !==''){
            setSearch(value);
            setPage(1);
          }else{
            setSearch('');
          }
        }}
        placeholder="Search categories..."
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
        isLoading={isLoading || deleteCategoryMutation.isPending}
        emptyMessage="No categories found"
        mobileCardRender={(category) => (
          <div className="space-y-2">
            <h3 className="font-semibold">{category.name}</h3>
            {category.description && (
              <p className="text-sm text-muted-foreground">{category.description}</p>
            )}
          </div>
        )}
      />

      <CategoryDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        category={editingCategory}
        onSuccess={() => {
          setEditingCategory(null);
        }}
      />
    </div>
  );
}

