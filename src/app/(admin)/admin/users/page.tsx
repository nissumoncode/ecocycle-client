﻿"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, Users } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/data-display/status-badge";
import { EmptyState } from "@/components/data-display/empty-state";
import { Pagination, type PaginationMeta } from "@/components/data-display/pagination";
import { userService } from "@/features/users/services/user.service";
import type { UserProfile } from "@/features/users/types/user.types";
import { formatDate } from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api/api-error";

export default function AdminUsersPage() {
  const [items, setItems] = useState<UserProfile[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await userService.getAdminUsers({
        page,
        limit: 15,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(role !== "all" ? { role } : {}),
      });
      setItems(data.items);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Unable to load users."));
    } finally {
      setLoading(false);
    }
  }, [page, search, role]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Console"
        title="Platform Users"
        description="Browse registered customers, operators, and administrators."
      />

      <Card className="rounded-2xl border-border shadow-xs">
        <CardHeader className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email or phone..."
              className="pl-9"
            />
          </div>
          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary"
          >
            <option value="all">All Roles</option>
            <option value="customer">Customers</option>
            <option value="operator">Operators</option>
            <option value="admin">Admins</option>
          </select>
        </CardHeader>

        <CardContent className="space-y-5">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full rounded-xl" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No users found"
              description="Try changing your search or role filter."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                    <th className="py-3 pr-4">User</th>
                    <th className="py-3 pr-4">Phone</th>
                    <th className="py-3 pr-4">Role</th>
                    <th className="py-3 pr-4">Requests</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((u) => (
                    <tr key={u.id} className="hover:bg-muted/30">
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-heading">{u.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {u.email}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">
                        {u.phoneNumber || "—"}
                      </td>
                      <td className="py-3 pr-4 uppercase text-xs font-semibold text-heading">
                        {u.role}
                      </td>
                      <td className="py-3 pr-4">{u.requestCount ?? 0}</td>
                      <td className="py-3 pr-4">
                        <StatusBadge
                          status={u.isActive !== false ? "ACTIVE" : "INACTIVE"}
                        />
                      </td>
                      <td className="py-3 pr-4 text-xs text-muted-foreground">
                        {formatDate(u.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Pagination pagination={pagination} onPageChange={setPage} />
        </CardContent>
      </Card>
    </div>
  );
}
