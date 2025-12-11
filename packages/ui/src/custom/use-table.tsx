import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
    useReactTable,
    getCoreRowModel,
    getExpandedRowModel,
    getPaginationRowModel,
    type ColumnDef,
    type PaginationState,
    type SortingState,
} from "@tanstack/react-table";

export function useTable<T>({
    queryKey,
    queryFn,
    pageSize: initialPageSize = 10,
    filters: initialFilters = {},
    columns,
}: {
    queryKey: string;
    queryFn: (params: Record<string, string>/*{ /!*offset: number; limit: number; filters: any*!/ [key: string]: string }*/) => Promise<{ data: T[]; total_count: number }>;
    pageSize?: number;
    filters?: Record<string, any>;
    columns: ColumnDef<T, any>[];
}) {
    const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: initialPageSize });
    const [filters, setFilters] = useState(initialFilters);
    const [sorting, setSorting] = useState<SortingState>([{ id: filters.sort_by, desc: filters.order_by==="desc" }]);
    const [rowSelection, setRowSelection] = useState({});
    const [expanded, setExpanded] = useState({});

    const params = useMemo(() => ({
        offset: String(pagination.pageIndex * pagination.pageSize),
        limit: String(pagination.pageSize),
        ...filters,
    }), [filters, pagination]);

    const { data, isLoading, isFetching } = useQuery({
        queryKey: [queryKey, params],
        queryFn: () => queryFn(params),
    });

    const table = useReactTable<T>({
        data: data?.data ?? [],
        columns,
        state: {
            expanded,
            pagination,
            rowSelection,
            sorting,
        },
        // enableRowSelection: true,
        manualSorting: true,
        manualPagination: true,
        rowCount: data?.total_count,
        // pageCount: Math.ceil(totalCount / pagination.pageSize),
        onPaginationChange: (updater) => {
            setPagination((old) => (typeof updater === "function" ? updater(old) : updater));
            setRowSelection({});
        },
        onSortingChange: (updater) => {
            const next = updater instanceof Function ? updater(sorting) : updater;
            setSorting(next);
            if (next.length > 0) {
                setFilters((p) => ({ ...p, sort_by: next[0]?.id ?? "id", order_by: next[0]?.desc ? "desc" : "asc" }));
            }
            setExpanded({});
            setRowSelection({});
            setPagination((p) => ({ ...p, pageIndex: 0 }));
        },
        onRowSelectionChange: setRowSelection,
        onExpandedChange: setExpanded,
        getSubRows: (row) => (row as any).children ?? [],
        getRowCanExpand: (row) => !!(row.original as any).children?.length,
        getCoreRowModel: getCoreRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
    });

    return {
        table,
        // data: data?.data ?? [],
        // totalCount: data?.total_count ?? 0,
        // pagination,
        // setPagination,
        filters,
        setFilters,
        isLoading,
    };
}
