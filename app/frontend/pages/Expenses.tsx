import React from "react";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "../components/ui/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Switch } from "../components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import { useModelIndex, useModelUpdate } from "@rhino-project/core/hooks";
import { useQueryClient } from "@tanstack/react-query";

import { ArrowUpDown, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

export default function Expenses() {
  const queryClient = useQueryClient();
  const { resources: categoriesData } = useModelIndex('category');
  const { resources: expensesData, isPending: expensesPending } = useModelIndex('expense');
  const { resources: recurringExpensesData } = useModelIndex('recurring_expense');

  const categories = categoriesData?.results ?? [];
  const expenses = expensesData?.results ?? [];
  const recurringExpenses = recurringExpensesData?.results ?? [];

  const { mutate: updateRecurringExpense } = useModelUpdate('recurring_expense', {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurring_expense'] });
    }
  });

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [tab, setTab] = useState("all");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const filteredRows = useMemo(() => {
    return expenses
      .filter((row: any) => (categoryFilter === "all" ? true : row.category_id?.toString() === categoryFilter))
      .filter((row: any) => (tab === "recurring" ? row.recurring : true))
      .filter((row: any) => {
        const categoryName = row.category?.name || "";
        const notes = row.notes || "";
        return `${categoryName} ${notes}`.toLowerCase().includes(query.toLowerCase());
      })
      .sort((a: any, b: any) => {
        const amountA = parseFloat(a.amount) || 0;
        const amountB = parseFloat(b.amount) || 0;
        return sortDirection === "asc" ? amountA - amountB : amountB - amountA;
      });
  }, [expenses, categoryFilter, tab, query, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const paginatedRows = filteredRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const toggleSort = () => {
    setSortDirection((value) => (value === "asc" ? "desc" : "asc"));
  };

  const handleToggle = (id: number, checked: boolean) => {
    updateRecurringExpense({ id, active: checked });
  };

  if (expensesPending) {
    return <div className="flex h-64 items-center justify-center">Loading expenses...</div>;
  }

  return (
    <div className="w-full min-w-0 bg-background text-foreground overflow-x-hidden">
      <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 gap-4">
          <Card>
            <CardContent className="flex flex-col gap-3 pt-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-1 flex-col gap-2 sm:flex-row">
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search notes or category"
                  className="sm:max-w-xs"
                />
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="sm:w-44">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All categories</SelectItem>
                    {categories.map((cat: any) => (
                      <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <Tabs value={tab} onValueChange={setTab}>
                  <TabsList>
                    <TabsTrigger value="all">All Expenses</TabsTrigger>
                    <TabsTrigger value="recurring">Recurring Expenses</TabsTrigger>
                  </TabsList>
                </Tabs>
                <Button asChild>
                  <Link to="/expenses/add" className="inline-flex items-center gap-1">
                    <Plus className="h-4 w-4" />
                    Add Expense
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Expense Records</CardTitle>
              <Button variant="ghost" size="sm" onClick={toggleSort}>
                <ArrowUpDown className="mr-1 h-4 w-4" />
                Sort: {sortDirection === "asc" ? "Low to High" : "High to Low"}
              </Button>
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
                      <TableHead>Type</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                          No expenses found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedRows.map((expense: any) => (
                        <TableRow key={expense.id}>
                          <TableCell>{expense.date}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: expense.category?.color || "hsl(var(--primary))" }}
                              />
                              {expense.category?.name || "Uncategorized"}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Link to={`/expenses/${expense.id}`} className="hover:underline text-primary font-medium">
                              {expense.notes || "No notes"}
                            </Link>
                          </TableCell>
                          <TableCell className="text-right font-semibold">${parseFloat(expense.amount).toFixed(2)}</TableCell>
                          <TableCell>
                            <Badge variant={expense.recurring ? "default" : "secondary"}>
                              {expense.recurring ? "Recurring" : "One-time"}
                            </Badge>
                          </TableCell>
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
                      <PaginationPrevious
                        href="#"
                        onClick={(event) => {
                          event.preventDefault();
                          setCurrentPage((value) => Math.max(1, value - 1));
                        }}
                      />
                    </PaginationItem>
                    {Array.from({ length: totalPages }).map((_, index) => (
                      <PaginationItem key={index}>
                        <PaginationLink
                          href="#"
                          isActive={currentPage === index + 1}
                          onClick={(event) => {
                            event.preventDefault();
                            setCurrentPage(index + 1);
                          }}
                        >
                          {index + 1}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={(event) => {
                          event.preventDefault();
                          setCurrentPage((value) => Math.min(totalPages, value + 1));
                        }}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </CardContent>
          </Card>
        </section>

        <section className="grid grid-cols-1">
          <Card>
            <CardHeader>
              <CardTitle>Recurring Subscriptions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Billing Cycle</TableHead>
                      <TableHead>Start Date</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="text-right">Active</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recurringExpenses.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                          No recurring subscriptions found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      recurringExpenses.map((subscription: any) => (
                        <TableRow key={subscription.id}>
                          <TableCell className="font-medium">{subscription.name}</TableCell>
                          <TableCell className="capitalize">{subscription.frequency}</TableCell>
                          <TableCell>{subscription.start_date}</TableCell>
                          <TableCell className="text-right font-semibold">${parseFloat(subscription.amount).toFixed(2)}</TableCell>
                          <TableCell className="text-right">
                            <div className="inline-flex items-center gap-2">
                              <Badge variant={subscription.active ? "default" : "secondary"}>
                                {subscription.active ? "On" : "Off"}
                              </Badge>
                              <Switch
                                checked={subscription.active}
                                onCheckedChange={(checked) => handleToggle(subscription.id, checked)}
                              />
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}