import React from "react";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { useModelIndex } from "@rhino-project/core/hooks";

import { AlertTriangle } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router-dom";

export default function Budgets() {
  const { resources: budgetsData, isPending: budgetsPending } = useModelIndex('budget');
  const { resources: expensesData } = useModelIndex('expense');

  const budgetsList = budgetsData?.results ?? [];
  const expenses = expensesData?.results ?? [];

  // Calculate spent amount per category
  const categorySpends = useMemo(() => {
    const spends: Record<number, number> = {};
    expenses.forEach((expense: any) => {
      const catId = expense.category_id;
      const amount = parseFloat(expense.amount) || 0;
      if (catId) {
        spends[catId] = (spends[catId] || 0) + amount;
      }
    });
    return spends;
  }, [expenses]);

  // Process budgets with real spent data
  const budgets = useMemo(() => {
    return budgetsList.map((budget: any) => {
      const spent = categorySpends[budget.category_id] || 0;
      const limit = parseFloat(budget.limit_amount) || 0;
      const usedPercent = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
      const threshold = budget.threshold || 80;
      const isAtRisk = usedPercent >= threshold;

      return {
        id: budget.id,
        category: budget.category?.name || "Uncategorized",
        spent,
        limit,
        usedPercent,
        threshold,
        isAtRisk
      };
    });
  }, [budgetsList, categorySpends]);

  const summary = useMemo(() => {
    const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0);
    const spent = budgets.reduce((sum, b) => sum + b.spent, 0);
    const remaining = totalBudget - spent;
    const atRisk = budgets.filter((b) => b.isAtRisk).length;

    return { totalBudget, spent, remaining, atRisk };
  }, [budgets]);

  const alerts = useMemo(() => {
    return budgets
      .filter((b) => b.isAtRisk)
      .map((b) => ({
        id: b.id,
        category: b.category,
        used: b.usedPercent,
        message: `You have used ${b.usedPercent}% of your $${b.limit.toFixed(2)} budget for ${b.category}. Only $${Math.max(0, b.limit - b.spent).toFixed(2)} remaining.`
      }));
  }, [budgets]);

  if (budgetsPending) {
    return <div className="flex h-64 items-center justify-center">Loading budgets...</div>;
  }

  return (
    <div className="w-full min-w-0 bg-background text-foreground overflow-x-hidden">
      <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 gap-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Total Budget</CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-semibold">${summary.totalBudget.toFixed(2)}</CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Spent</CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-semibold">${summary.spent.toFixed(2)}</CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Remaining</CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-semibold">${summary.remaining.toFixed(2)}</CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">At Risk</CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-semibold">{summary.atRisk}</CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Active Budgets</CardTitle>
              <Button asChild>
                <Link to="/budgets/manage">Manage Budgets</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead>Used</TableHead>
                      <TableHead className="text-right">Spent / Limit</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {budgets.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                          No active budgets found. Click "Manage Budgets" to set one.
                        </TableCell>
                      </TableRow>
                    ) : (
                      budgets.map((budget) => (
                        <TableRow key={budget.id}>
                          <TableCell className="font-medium">{budget.category}</TableCell>
                          <TableCell className="min-w-40">
                            <Progress value={budget.usedPercent} />
                          </TableCell>
                          <TableCell className="text-right">${budget.spent.toFixed(2)} / ${budget.limit.toFixed(2)}</TableCell>
                          <TableCell>
                            <Badge variant={budget.isAtRisk ? "destructive" : "secondary"}>
                              {budget.isAtRisk ? "At Risk" : "Healthy"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm" asChild>
                              <Link to={`/budgets/${budget.id}`}>View</Link>
                            </Button>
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

        <section className="grid grid-cols-1">
          <Card>
            <CardHeader>
              <CardTitle>Budget Alerts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {alerts.length === 0 ? (
                <p className="text-sm text-muted-foreground">No alerts right now. Your budgets are on track.</p>
              ) : (
                alerts.map((alert) => (
                  <Alert key={alert.id} variant="destructive" className="bg-destructive/10 text-destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle className="flex items-center gap-2">
                      {alert.category}
                      <Badge variant="destructive">{alert.used}% used</Badge>
                    </AlertTitle>
                    <AlertDescription>{alert.message}</AlertDescription>
                  </Alert>
                ))
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}