"use client";

import { useMemo } from "react";
import { useTable } from "@repo/ui/custom/use-table";
import { getAccounts } from "@repo/ui/actions/accounts";
import type { ColumnDef } from "@tanstack/react-table";
import type { AccountSchema } from "../../schema/accounts";

import { Badge } from "@repo/ui/components/badge";
import { CustomTable } from "@repo/ui/custom/data-table";
import { Input } from "@repo/ui/components/input";
import { Link } from "@repo/hooks/src/api/router";

export function AccountTable() {
    const columns = useMemo<ColumnDef<AccountSchema, any>[]>(() => [
        {
            id: "email",
            header: "Email",
            accessorKey: "email",
            enableSorting: true,
            meta: { className: "w-full flex-1" },
            cell: ({ row, getValue }) => {
                return (
                    <Link className="text-foreground w-fit px-0 text-start hover:underline" href={`/admin/accounts/${row.original.id}/edit`}>
                        {getValue()}
                    </Link>
                );
            },
        },
        {
            id: "type",
            header: "Type",
            accessorKey: "type",
            enableSorting: false,
            meta: { className: "w-full flex-1" },
            cell: ({ getValue }) => {
                return (
                    <Badge variant={"secondary"}>
                        {getValue()}
                    </Badge>
                );
            },
        },
        {
            id: "name",
            header: "Name",
            accessorKey: "name",
            enableSorting: true,
        },
        {
            id: "id",
            header: "id",
            accessorKey: "id",
            enableSorting: false,
            meta: { className: "w-full flex-1" },
        },
        {
            id: "status",
            header: "Status",
            accessorKey: "status",
            enableSorting: false,
            meta: { className: "w-full flex-1" },
            cell: ({ getValue }) => {
                return (
                    <Badge variant={"default"} className="bg-blue-500 text-white">
                        {getValue()}
                    </Badge>
                );
            },
        },
    ], []);

    const { table, filters, setFilters, isLoading } = useTable<AccountSchema>({
        columns,
        filters: {
            sort_by: "name", // required
            order_by: "asc", // required
            status: "all",
        },
        queryKey: "accounts",
        queryFn: async (params) => {
            const { status, name, ...rest } = params;
            const query = new URLSearchParams({
                ...rest,
                ...(name ? { email: `${name}`.trim() } : {}), // Search param:
                ...(status !== "all" ? { status } : {}),     // Status param
            }).toString();
            const res = await getAccounts(query);
            return { total_count: res.total_count, data: res.data };
        },
    });

    return (
        <div className="w-full flex-col justify-start gap-6">
            <div className="flex items-center py-4">
                <Input
                    placeholder="Filter email..."
                    onChange={(e) => setFilters((p) => ({ ...p, name: e.target.value }))}
                    className="max-w-sm"
                />
            </div>
            <CustomTable table={table} isLoading={isLoading} />
        </div>
    );
}
