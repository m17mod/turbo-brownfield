"use client";

import { flexRender, type Table as TTable } from "@tanstack/react-table";
import { Button } from "@repo/ui/components/button";
import { Label } from "@repo/ui/components/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@repo/ui/components/select";
import { Skeleton } from "@repo/ui/components/skeleton";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@repo/ui/components/table";
import { cn } from "@repo/ui/lib/utils";
import { ArrowUp, ArrowDown, ArrowUpDown, ArrowLeft, ArrowRight } from "lucide-react";

export function CustomTable<T>({
    table,
    isLoading,
}: {
    table: TTable<T>,
    isLoading: boolean;
}) {
    const state = table.getState();

    return (
        <div className="flex flex-col gap-4 text-sm">
            <div className="overflow-hidden rounded-lg border">
                <Table>
                    <TableHeader className="bg-muted sticky top-0 z-10">
                        {table.getHeaderGroups().map((hg) => (
                            <TableRow key={hg.id}>
                                {hg.headers.map((h) => (
                                    <TableHead
                                        key={h.id}
                                        className={cn(
                                            (h.column.columnDef.meta as any)?.className,
                                            h.column.getCanSort() && "cursor-pointer select-none",
                                        )}
                                        onClick={h.column.getCanSort() ? h.column.getToggleSortingHandler() : undefined}
                                    >
                                        {flexRender(h.column.columnDef.header, h.getContext())}
                                        {{
                                            asc: ' 🔼',
                                            desc: ' 🔽',
                                        }[h.column.getIsSorted() as string] ?? null}
                                        {h.column.getCanSort() && (
                                            <span className="inline-block ml-1">
                                                    {h.column.getIsSorted() === "asc" && <ArrowUp className="h-3 w-3" />}
                                                {h.column.getIsSorted() === "desc" && <ArrowDown className="h-3 w-3" />}
                                                {!h.column.getIsSorted() && <ArrowUpDown className="h-3 w-3 opacity-50" />}
                                                </span>
                                        )}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>

                    <TableBody>
                        {isLoading ? (
                            // Skeleton loading rows
                            Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    {table.getAllColumns().map((col) => (
                                        <TableCell key={col.id}>
                                            <Skeleton className="h-4 w-full rounded-md" />
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : table.getRowModel().rows.length > 0 ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow key={row.id} >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={table.getAllColumns().length} className="text-center text-gray-500">
                                    No result
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between">
                <div className="hidden items-center gap-2 lg:flex">
                    <Label htmlFor="rows-per-page" className="text-sm font-medium">
                        Rows per page
                    </Label>
                    <Select
                        value={`${state.pagination.pageSize}`}
                        onValueChange={(value) => table.setPageSize(Number(value))}
                    >
                        <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                            <SelectValue placeholder={state.pagination.pageSize} />
                        </SelectTrigger>
                        <SelectContent side="top">
                            {[10, 20, 30, 40, 50].map((pageSize) => (
                                <SelectItem key={pageSize} value={`${pageSize}`}>
                                    {pageSize}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <Button variant="outline" size="sm" disabled={!table.getCanPreviousPage()} onClick={table.previousPage}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Previous
                </Button>
                Page {state.pagination.pageIndex + 1} of {table.getPageCount()}
                <Button variant="outline" size="sm" disabled={!table.getCanNextPage()} onClick={table.nextPage}>
                    Next
                    <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
            </div>
        </div>
    );
}
