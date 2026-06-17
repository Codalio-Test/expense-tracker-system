import React, { useState } from "react";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { useModelShow, useModelIndex, useModelUpdate } from "@rhino-project/core/hooks";
import { useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router-dom";

export default function BudgetDetail() {
  const { id } = useParams();
  const queryClient = useQueryClient();

  const { resource: budget, isPending: budgetPending } = useModelShow('budget', id ? parseInt(id) : null, {
    queryOptions: { enabled: !!id }
  });

  const { resources: expensesData } = useModelIndex('expense');
  const expenses = expensesData?.results ?? [];

  const { mutate: updateBudget } = useModelUpdate('budget', {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget', id ? parseInt(id) : null] });
    }
  });

  // Filter expenses for this budget's category
  const transactions = React.useMemo(() => {
    if (!budget) return [];
    return expenses.filter((expense: any) => expense.category_id === budget.category_id);
  }, [budget, expenses]);

  // Calculate spent amount
  const spent = React.useMemo(() => {
    return transactions.reduce((sum: number, expense: any) => sum + (parseFloat(expense.amount) || 0), 0);
  }, [transactions]);

  const limit = budget ? parseFloat(budget.limit_amount) || 0 : 0;
  const usedPercent = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
  const threshold = budget?.threshold || 80;
  const isAtRisk = usedPercent >= threshold;

  const handleAdjustLimit = () => {
    const newLimit = prompt("Enter new monthly limit:", limit.toString());
    if (newLimit && !isNaN(parseFloat(newLimit))) {
      updateBudget({
        id: parseInt(id!),
        limit_amount: parseFloat(newLimit)
      });
    }
  };

  if (budgetPending || !budget) {
    return <div className="flex h-64 items-center justify-center">Loading budget details...</div>;
  }

  return (
    <div className="w-full min-w-0 bg-background text-foreground overflow-x-hidden">
      <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle>Budget #{id}</CardTitle>
              <CardDescription>Track this category against monthly targets.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge>{budget.category?.name || "Uncategorized"}</Badge>
                <Badge variant={isAtRisk ? "destructive" : "secondary"}>
                  {isAtRisk ? "At Risk" : "Healthy"}
                </Badge>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span>Used this month</span>
                  <span>{usedPercent}%</span>
                </div>
                <Progress value={usedPercent} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Limit</p>
                  <p className="text-lg font-semibold">${limit.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Spent</p>
                  <p className="text-lg font-semibold">${spent.toFixed(2)}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleAdjustLimit}>Edit Budget</Button>
                <Button onClick={handleAdjustLimit}>Adjust Limit</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                          No transactions found for this category.
                        </TableCell>
                      </TableRow>
                    ) : (
                      transactions.map((row: any) => (
                        <TableRow key={row.id}>
                          <TableCell>{row.date}</TableCell>
                          <TableCell>{row.notes || "No notes"}</TableCell>
                          <TableCell className="text-right font-semibold">${parseFloat(row.amount).toFixed(2)}</TableCell>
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