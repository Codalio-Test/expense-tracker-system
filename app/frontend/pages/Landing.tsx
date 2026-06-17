import React from "react";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { useModelIndex } from "@rhino-project/core/hooks";

import { AlertCircle, ArrowRight, PiggyBank, Repeat, TrendingDown, WalletCards } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router-dom";

export default function Landing() {
  const { resources: expensesData, isPending: expensesPending } = useModelIndex('expense');
  const { resources: budgetsData } = useModelIndex('budget');
  const { resources: recurringExpensesData } = useModelIndex('recurring_expense');

  const expenses = expensesData?.results ?? [];
  const budgetsList = budgetsData?.results ?? [];
  const recurringExpenses = recurringExpensesData?.results ?? [];

  // Calculate monthly spend
  const monthlySpend = useMemo(() => {
    return expenses.reduce((sum: number, expense: any) => sum + (parseFloat(expense.amount) || 0), 0);
  }, [expenses]);

  // Calculate recurring total
  const recurringTotal = useMemo(() => {
    return recurringExpenses
      .filter((re: any) => re.active)
      .reduce((sum: number, re: any) => sum + (parseFloat(re.amount) || 0), 0);
  }, [recurringExpenses]);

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

      return {
        name: budget.category?.name || "Uncategorized",
        used: usedPercent
      };
    });
  }, [budgetsList, categorySpends]);

  const atRiskCount = useMemo(() => {
    return budgets.filter((budget) => budget.used >= 80).length;
  }, [budgets]);

  // Get 5 most recent expenses
  const recentExpenses = useMemo(() => {
    return [...expenses]
      .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5)
      .map((expense: any) => ({
        id: expense.id,
        date: expense.date,
        category: expense.category?.name || "Uncategorized",
        note: expense.notes || "No notes",
        amount: parseFloat(expense.amount) || 0
      }));
  }, [expenses]);

  if (expensesPending) {
    return <div className="flex h-64 items-center justify-center">Loading dashboard...</div>;
  }

  return (
    <div className="w-full min-w-0 bg-background text-foreground overflow-x-hidden">
      <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-5">
          <Card className="col-span-1 overflow-hidden border-0 bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-md xl:col-span-3">
            <CardHeader>
              <Badge className="w-fit bg-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/30">Financial Clarity</Badge>
              <CardTitle className="text-2xl sm:text-3xl">Track every dollar with confidence</CardTitle>
              <CardDescription className="text-primary-foreground/90">
                Get a clear snapshot of spending, budgets, and recurring bills.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button asChild variant="secondary">
                <Link to="/expenses/add">Add Expense</Link>
              </Button>
              <Button asChild variant="outline" className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10">
                <Link to="/reports" className="inline-flex items-center gap-1">
                  View Reports
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <div className="col-span-1 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-2 xl:grid-cols-1">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Monthly spend</CardDescription>
                <CardTitle className="text-2xl">${monthlySpend.toFixed(2)}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <TrendingDown className="h-3.5 w-3.5 text-emerald-500" />
                  Active tracking
                </div>
                <Progress value={Math.min(100, monthlySpend / 10)} />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="grid grid-cols-2 gap-3 pt-6">
                <div>
                  <p className="text-xs text-muted-foreground">Budget used</p>
                  <p className="text-lg font-semibold text-foreground">
                    {budgets.length > 0 ? `${Math.round(budgets.reduce((sum, b) => sum + b.used, 0) / budgets.length)}%` : "0%"}
                  </p>
                </div>
                <WalletCards className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Recurring total</p>
                  <p className="text-lg font-semibold text-foreground">${recurringTotal.toFixed(2)}</p>
                </div>
                <Repeat className="h-5 w-5 text-accent" />
                <div>
                  <p className="text-xs text-muted-foreground">Savings rate</p>
                  <p className="text-lg font-semibold text-foreground">18%</p>
                </div>
                <PiggyBank className="h-5 w-5 text-primary" />
              </CardContent>
            </Card>
          </div>
        </section>
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle>Recent Expenses</CardTitle>
            </CardHeader>
            <CardContent>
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
                    {recentExpenses.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                          No expenses logged yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      recentExpenses.map((expense) => (
                        <TableRow key={expense.id}>
                          <TableCell className="text-muted-foreground">{expense.date}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{expense.category}</Badge>
                          </TableCell>
                          <TableCell>{expense.note}</TableCell>
                          <TableCell className="text-right font-medium">${expense.amount.toFixed(2)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Budget Health</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {budgets.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  No active budgets.
                </div>
              ) : (
                budgets.map((budget) => (
                  <div key={budget.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <p className="font-medium text-foreground">{budget.name}</p>
                      <span className="text-muted-foreground">{budget.used}%</span>
                    </div>
                    <Progress value={budget.used} />
                  </div>
                ))
              )}

              {atRiskCount > 0 ? (
                <Alert variant="destructive" className="bg-destructive/10 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>{atRiskCount} budget(s) above 80%</AlertTitle>
                  <AlertDescription>Review categories nearing their monthly limit.</AlertDescription>
                </Alert>
              ) : null}
            </CardContent>
          </Card>
        </section>
        <section className="grid grid-cols-1">
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
              <p className="max-w-2xl text-sm text-foreground sm:text-base">
                Start by logging your latest expense and keep your budget accurate.
              </p>
              <Button asChild>
                <Link to="/expenses/add">Log Expense</Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}