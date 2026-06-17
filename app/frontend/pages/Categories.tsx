import React from "react";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "../components/ui/chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { useModelIndex } from "@rhino-project/core/hooks";
import { Link } from "react-router-dom";
import { Pie, PieChart } from "recharts";

export default function Categories() {
  const { resources: categoriesData, isPending: categoriesPending } = useModelIndex('category');
  const { resources: expensesData } = useModelIndex('expense');

  const categories = categoriesData?.results ?? [];
  const expenses = expensesData?.results ?? [];

  // Calculate monthly spend per category
  const categorySpends = React.useMemo(() => {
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

  // Prepare chart data
  const chartData = React.useMemo(() => {
    return categories.map((cat: any) => {
      const spend = categorySpends[cat.id] || 0;
      return {
        name: cat.name.toLowerCase(),
        value: spend || 1, // fallback to 1 for visual representation if 0
        fill: cat.color || "hsl(var(--primary))"
      };
    });
  }, [categories, categorySpends]);

  // Prepare chart config dynamically
  const chartConfig = React.useMemo(() => {
    const config: Record<string, { label: string; color: string }> = {};
    categories.forEach((cat: any) => {
      config[cat.name.toLowerCase()] = {
        label: cat.name,
        color: cat.color || "hsl(var(--primary))"
      };
    });
    return config;
  }, [categories]);

  if (categoriesPending) {
    return <div className="flex h-64 items-center justify-center">Loading categories...</div>;
  }

  return (
    <div className="w-full min-w-0 bg-background text-foreground overflow-x-hidden">
      <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Categories</CardTitle>
              <Button asChild>
                <Link to="/categories/manage">Manage Categories</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Parent</TableHead>
                      <TableHead className="text-right">Monthly Spend</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                          No categories found. Click "Manage Categories" to add one.
                        </TableCell>
                      </TableRow>
                    ) : (
                      categories.map((category: any) => (
                        <TableRow key={category.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <span
                                className="h-3 w-3 rounded-full"
                                style={{ backgroundColor: category.color || "hsl(var(--primary))" }}
                              />
                              {category.name}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={category.business_only ? "secondary" : "outline"}>
                              {category.business_only ? "Business Only" : "Personal/Business"}
                            </Badge>
                          </TableCell>
                          <TableCell>{category.parent?.name || "-"}</TableCell>
                          <TableCell className="text-right font-semibold">
                            ${(categorySpends[category.id] || 0).toFixed(2)}
                          </TableCell>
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
              <CardTitle>Usage Chart</CardTitle>
            </CardHeader>
            <CardContent>
              {categories.length === 0 ? (
                <div className="flex h-64 items-center justify-center text-muted-foreground">
                  No data to display
                </div>
              ) : (
                <ChartContainer config={chartConfig} className="h-64 w-full">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={82}
                    />
                  </PieChart>
                </ChartContainer>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}