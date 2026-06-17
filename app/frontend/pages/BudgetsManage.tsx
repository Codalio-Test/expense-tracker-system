import React, { useState } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Switch } from "../components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { useModelIndex, useModelCreate, useModelUpdate, useModelDelete, useBaseOwnerId } from "@rhino-project/core/hooks";
import { useQueryClient } from "@tanstack/react-query";

export default function BudgetsManage() {
  const queryClient = useQueryClient();
  const baseOwnerId = useBaseOwnerId();
  const { resources: categoriesData } = useModelIndex('category');
  const { resources: budgetsData, isPending: budgetsPending } = useModelIndex('budget');

  const categories = categoriesData?.results ?? [];
  const budgets = budgetsData?.results ?? [];

  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState("500");
  const [threshold, setThreshold] = useState("80");
  const [rollover, setRollover] = useState(false);
  const [error, setError] = useState("");

  const { mutate: createBudget } = useModelCreate('budget', {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget'] });
      setCategory("");
      setLimit("500");
      setThreshold("80");
      setRollover(false);
    },
    onError: (err: any) => {
      setError(err?.response?.data?.errors?.full_messages?.[0] || err?.response?.data?.errors?.[0] || "Failed to save budget");
    }
  });

  const { mutate: updateBudget } = useModelUpdate('budget', {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget'] });
    }
  });

  const { mutate: deleteBudget } = useModelDelete('budget', {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget'] });
    }
  });

  const handleCreateBudget = (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (!category) {
      setError("Please select a category");
      return;
    }

    createBudget({
      category_id: parseInt(category),
      limit_amount: parseFloat(limit),
      threshold: parseInt(threshold),
      rollover,
      period: "monthly",
      organization_id: baseOwnerId
    });
  };

  const updateBudgetField = (id: number, field: "limit_amount" | "threshold", value: string) => {
    const parsedValue = field === "limit_amount" ? parseFloat(value) : parseInt(value);
    if (!isNaN(parsedValue)) {
      updateBudget({ id, [field]: parsedValue });
    }
  };

  const removeBudget = (id: number) => {
    if (confirm("Are you sure you want to delete this budget?")) {
      deleteBudget({ id });
    }
  };

  if (budgetsPending) {
    return <div className="flex h-64 items-center justify-center">Loading budgets...</div>;
  }

  return (
    <div className="w-full min-w-0 overflow-x-hidden bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Create Budget</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleCreateBudget}>
                {error && (
                  <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                    {error}
                  </div>
                )}
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat: any) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="limit">Monthly limit</Label>
                  <Input id="limit" type="number" value={limit} onChange={(event) => setLimit(event.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="threshold">Alert threshold (%)</Label>
                  <Input id="threshold" type="number" value={threshold} onChange={(event) => setThreshold(event.target.value)} />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <p className="text-sm text-foreground">Enable rollover</p>
                  <Switch checked={rollover} onCheckedChange={setRollover} />
                </div>
                <Button type="submit" className="w-full">Save Budget</Button>
              </form>
            </CardContent>
          </Card>

          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle>Existing Budgets</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead>Limit</TableHead>
                      <TableHead>Alert %</TableHead>
                      <TableHead>Rollover</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {budgets.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                          No budgets found. Create one on the left.
                        </TableCell>
                      </TableRow>
                    ) : (
                      budgets.map((budget: any) => (
                        <TableRow key={budget.id}>
                          <TableCell className="font-medium">{budget.category?.name || "Uncategorized"}</TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={budget.limit_amount}
                              onChange={(event) => updateBudgetField(budget.id, "limit_amount", event.target.value)}
                              className="h-8 max-w-28"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={budget.threshold}
                              onChange={(event) => updateBudgetField(budget.id, "threshold", event.target.value)}
                              className="h-8 max-w-24"
                            />
                          </TableCell>
                          <TableCell>{budget.rollover ? "Yes" : "No"}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => removeBudget(budget.id)}>Remove</Button>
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