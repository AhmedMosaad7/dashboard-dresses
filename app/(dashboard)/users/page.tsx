"use client";

import { useState } from "react";
import { useUsers, useDeleteUser } from "@/lib/api/hooks/users.hooks";
import { DataTable, Column } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Edit, Trash2 } from "lucide-react";
import { IUser } from "@/types/user.type";
import { useSession } from "@/lib/hooks/useSession";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";
import { UserDialog } from "@/components/user-dialog";
import { useDebounce } from "@/lib/hooks/use-debounce";
import SearchInput from "@/components/ui/search";
import { Role } from "@/types";
import { Badge } from "@/components/ui/badge";

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<IUser | null>(null);
  const { data, isLoading } = useUsers({ page, limit, search: debouncedSearch });
  const deleteUserMutation = useDeleteUser();
  const { toast } = useToast();
  const { data: session } = useSession();
  const userRole = session?.user?.role;
  const canCreate = hasPermission(userRole as Role, PERMISSIONS.USERS_CREATE);
  const canUpdate = hasPermission(userRole as Role, PERMISSIONS.USERS_UPDATE);
  const canDelete = hasPermission(userRole as Role, PERMISSIONS.USERS_DELETE);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      await deleteUserMutation.mutateAsync(id);
      toast({
        title: "Success",
        description: "User deleted successfully",
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to delete user";
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "super_admin":
        return "default";
      case "branch_admin":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "super_admin":
        return "Super Admin";
      case "branch_admin":
        return "Branch Admin";
      default:
        return role;
    }
  };

  const columns: Column<IUser>[] = [
    {
      key: "name",
      label: "Name",
      render: (user) => <div className="font-medium">{user.name}</div>,
    },
    {
      key: "email",
      label: "Email",
      hideOnMobile: true,
    },
    {
      key: "role",
      label: "Role",
      render: (user) => (
        <Badge variant={getRoleBadgeVariant(user.role)}>
          {getRoleLabel(user.role)}
        </Badge>
      ),
    },
    {
      key: "isActive",
      label: "Status",
      hideOnMobile: true,
      render: (user) => (
        <Badge variant={user.isActive ? "default" : "secondary"}>
          {user.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    ...(canUpdate || canDelete
      ? [
    {
      key: "actions",
      label: "Actions",
      render: (user: IUser) => (
        <div className="flex items-center gap-2">
          {canUpdate && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditingUser(user);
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
              onClick={() => handleDelete(user._id)}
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
            Users
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage system users and permissions
          </p>
        </div>
        {canCreate && (
          <Button
            className="bg-gradient-to-r from-brand-hot to-primary"
            onClick={() => {
              setEditingUser(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add User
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
        placeholder="Search users..."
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
        isLoading={isLoading || deleteUserMutation.isPending}
        emptyMessage="No users found"
        mobileCardRender={(user) => (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{user.name}</h3>
              <Badge variant={user.isActive ? "default" : "secondary"}>
                {user.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <Badge variant={getRoleBadgeVariant(user.role)}>
              {getRoleLabel(user.role)}
            </Badge>
          </div>
        )}
      />

      <UserDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        user={editingUser}
        onSuccess={() => {
          setEditingUser(null);
        }}
      />
    </div>
  );
}
