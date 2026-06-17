import React from "react";
import { Button } from "../components/ui/button";
import { Calendar } from "../components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Checkbox } from "../components/ui/checkbox";
import { Input } from "../components/ui/input";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "../components/ui/pagination";
import { Popover, PopoverContent, PopoverTrigger } from "../components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { useModelIndex } from "@rhino-project/core/hooks";

import { ArrowUpDown, Download } from "lucide-react";
import { useMemo, useState } from "react";

export default function ReportsView() {
  const { resources: categoriesData } = useModelIndex('category');
  const { resources: expensesData, isPending: expensesPending } = useModelIndex('expense');

  const categories = categoriesData?.results ?? [];
  const expenses = expensesData?.results ?? [];

  const [tagFilter, setTagFilter] = useState("");
  const [category, setCategory] = useState("all");
  const [expenseType, setExpenseType] = useState("all");
  const [businessOnly, setBusinessOnly] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const runReport = () => {
    setPage(1);
  };

  const toggleSort = () => {
    setSortDirection((value) => (value === "asc" ? "desc" : "asc"));
  };

  const filteredRows = useMemo(() => {
    return expenses
      .filter((row: any) => (category === "all" ? true : row.category_id?.toString() === category))
      .filter((row: any) => {
        if (expenseType === "all") return true;
        if (expenseType === "recurring") return row.recurring;
        return !row.recurring;
      })
      .filter((row: any) => (businessOnly ? row.business : true))
      .filter((row: any) => {
        const categoryName = row.category?.name || "";
        const notes = row.notes || "";
        return `${categoryName} ${notes}`.toLowerCase().includes(tagFilter.toLowerCase());
      })
      .sort((a: any, b: any) => {
        const amountA = parseFloat(a.amount) || 0;
        const amountB = parseFloat(b.amount) || 0;
        return sortDirection === "asc" ? amountA - amountB : amountB - amountA;
      });
  }, [expenses, category, expenseType, businessOnly, tagFilter, sortDirection]);

  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const pageRows = filteredRows.slice((page - 1) * pageSize, page * pageSize);

  if (expensesPending) {
    return <div className="flex h-64 items-center justify-center">Loading report data...</div>;
  }

  return (
    <div className="w-full min-w-0 bg-background text-foreground overflow-x-hidden">
      <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Report Builder</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm text-foreground">Project tag</p>
                <Input value={tagFilter} onChange={(event) => setTagFilter(event.target.value)} placeholder="e.g. Q1 planning" />
              </div>
              <div className="space-y-2">
                <p className="text-sm text-foreground">Category</p>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All categories</SelectItem>
                    {categories.map((cat: any) => (
                      <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-foreground">Type</p>
                <Select value={expenseType} onValueChange={setExpenseType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All types</SelectItem>
                    <SelectItem value="one_time">One-time</SelectItem>
                    <SelectItem value="recurring">Recurring</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-foreground">Date</p>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">Pick day</Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-foreground">
                <Checkbox checked={businessOnly} onCheckedChange={(checked) => setBusinessOnly(Boolean(checked))} />
                Business expenses only
              </label>
              <Button className="w-full" onClick={runReport}>Generate Report</Button>
            </CardContent>
          </Card>

          <Card className="xl:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Result Table</CardTitle>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <Download className="mr-1 h-4 w-4" />
                  CSV
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="mr-1 h-4 w-4" />
                  PDF
                </Button>
                <Button variant="ghost" size="sm" onClick={toggleSort}>
                  <ArrowUpDown className="mr-1 h-4 w-4" />
                  Sort
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pageRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                          No expenses found matching the criteria.
                        </TableCell>
                      </TableRow>
                    ) : (
                      pageRows.map((row: any) => (
                        <TableRow key={row.id}>
                          <TableCell>{row.date}</TableCell>
                          <TableCell>{row.category?.name || "Uncategorized"}</TableCell>
                          <TableCell>{row.notes || "No notes"}</TableCell>
                          <TableCell className="text-right font-semibold">${parseFloat(row.amount).toFixed(2)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              {totalPages > 1 && (
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious href="#" onClick={(event) => { event.preventDefault(); setPage((value) => Math.max(1, value - 1)); }} />
                    </PaginationItem>
                    {Array.from({ length: totalPages }).map((_, index) => (
                      <PaginationItem key={index}>
                        <PaginationLink href="#" isActive={page === index + 1} onClick={(event) => { event.preventDefault(); setPage(index + 1); }}>
                          {index + 1}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationNext href="#" onClick={(event) => { event.preventDefault(); setPage((value) => Math.min(totalPages, value + 1)); }} />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}