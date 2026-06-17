import React from "react";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Calendar } from "../components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "../components/ui/chart";
import { Popover, PopoverContent, PopoverTrigger } from "../components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import { useModelIndex } from "@rhino-project/core/hooks";

import { ArrowDownRight, ArrowUpRight, CalendarIcon, ExternalLink, Trophy } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Line, LineChart, Pie, PieChart, XAxis } from "recharts";

export default function Reports() {
  const { resources: expensesData, isPending: expensesPending } = useModelIndex('expense');
  const { resources: budgetsData } = useModelIndex('budget');

  const expenses = expensesData?.results ?? [];
  const budgets = budgetsData?.results ?? [];

  const [reportTab, setReportTab] = useState("spending");
  const [period, setPeriod] = useState("30d");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  // Calculate spend over time (grouped by month)
  const trendData = useMemo(() => {
    const monthlySpends: Record<string, number> = {};
    expenses.forEach((expense: any) => {
      if (expense.date) {
        const date = new Date(expense.date);
        const monthName = date.toLocaleString('default', { month: 'short' });
        monthlySpends[monthName] = (monthlySpends[monthName] || 0) + (parseFloat(expense.amount) || 0);
      }
    });

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return months
      .filter(m => monthlySpends[m] !== undefined)
      .map(m => ({
        month: m,
        spend: monthlySpends[m]
      }));
  }, [expenses]);

  // Calculate category share
  const categoryData = useMemo(() => {
    const categorySpends: Record<string, number> = {};
    expenses.forEach((expense: any) => {
      const catName = expense.category?.name || "Uncategorized";
      categorySpends[catName] = (categorySpends[catName] || 0) + (parseFloat(expense.amount) || 0);
    });

    return Object.entries(categorySpends).map(([name, value]) => ({
      name: name.toLowerCase(),
      value,
      fill: `hsl(var(--primary))`
    }));
  }, [expenses]);

  // Calculate budget vs actual
  const compareData = useMemo(() => {
    return budgets.map((budget: any) => {
      const catId = budget.category_id;
      const catName = budget.category?.name || "Uncategorized";
      const actual = expenses
        .filter((e: any) => e.category_id === catId)
        .reduce((sum: number, e: any) => sum + (parseFloat(e.amount) || 0), 0);

      return {
        category: catName,
        budget: parseFloat(budget.limit_amount) || 0,
        actual
      };
    });
  }, [budgets, expenses]);

  // Calculate summary metrics
  const summaryMetrics = useMemo(() => {
    if (expenses.length === 0) {
      return { highestCategory: "N/A", largestExpense: 0, largestExpenseNotes: "No expenses logged" };
    }

    // Highest category
    const categorySpends: Record<string, number> = {};
    expenses.forEach((expense: any) => {
      const catName = expense.category?.name || "Uncategorized";
      categorySpends[catName] = (categorySpends[catName] || 0) + (parseFloat(expense.amount) || 0);
    });
    const highestCategory = Object.entries(categorySpends).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";

    // Largest single expense
    const sortedExpenses = [...expenses].sort((a: any, b: any) => parseFloat(b.amount) - parseFloat(a.amount));
    const largestExpense = parseFloat(sortedExpenses[0]?.amount) || 0;
    const largestExpenseNotes = sortedExpenses[0]?.notes || "No notes";

    return { highestCategory, largestExpense, largestExpenseNotes };
  }, [expenses]);

  if (expensesPending) {
    return <div className="flex h-64 items-center justify-center">Loading reports...</div>;
  }

  return (
    <div className="w-full min-w-0 bg-background text-foreground overflow-x-hidden">
      <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 gap-4">
          <Card>
            <CardContent className="flex flex-col gap-3 pt-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <Tabs value={reportTab} onValueChange={setReportTab}>
                  <TabsList>
                    <TabsTrigger value="spending">Spending Trends</TabsTrigger>
                    <TabsTrigger value="category">Category Split</TabsTrigger>
                    <TabsTrigger value="cashflow">Cash Flow</TabsTrigger>
                  </TabsList>
                </Tabs>
                <Select value={period} onValueChange={setPeriod}>
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="Period" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30d">Last 30 days</SelectItem>
                    <SelectItem value="90d">Last 90 days</SelectItem>
                    <SelectItem value="ytd">Year to date</SelectItem>
                  </SelectContent>
                </Select>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="inline-flex items-center gap-1">
                      <CalendarIcon className="h-4 w-4" />
                      Pick date
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
              <Button asChild>
                <Link to="/reports/view" className="inline-flex items-center gap-1">
                  Open Detailed View
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Spend Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                {trendData.length === 0 ? (
                  <div className="flex h-56 items-center justify-center text-muted-foreground">No data to display</div>
                ) : (
                  <ChartContainer
                    config={{ spend: { label: "Spend", color: "hsl(var(--primary))" } }}
                    className="h-56 w-full"
                  >
                    <LineChart data={trendData}>
                      <CartesianGrid vertical={false} />
                      <XAxis dataKey="month" tickLine={false} axisLine={false} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line type="monotone" dataKey="spend" stroke="var(--color-spend)" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ChartContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Category Share</CardTitle>
              </CardHeader>
              <CardContent>
                {categoryData.length === 0 ? (
                  <div className="flex h-56 items-center justify-center text-muted-foreground">No data to display</div>
                ) : (
                  <ChartContainer
                    config={{}}
                    className="h-56 w-full"
                  >
                    <PieChart>
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={72} />
                      <ChartLegend content={<ChartLegendContent />} />
                    </PieChart>
                  </ChartContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Budget vs Actual</CardTitle>
              </CardHeader>
              <CardContent>
                {compareData.length === 0 ? (
                  <div className="flex h-56 items-center justify-center text-muted-foreground">No data to display</div>
                ) : (
                  <ChartContainer
                    config={{ budget: { label: "Budget", color: "hsl(var(--accent))" }, actual: { label: "Actual", color: "hsl(var(--primary))" } }}
                    className="h-56 w-full"
                  >
                    <BarChart data={compareData}>
                      <CartesianGrid vertical={false} />
                      <XAxis dataKey="category" tickLine={false} axisLine={false} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Bar dataKey="budget" fill="var(--color-budget)" radius={4} />
                      <Bar dataKey="actual" fill="var(--color-actual)" radius={4} />
                    </BarChart>
                  </ChartContainer>
                )}
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Highest category</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-lg font-semibold">{summaryMetrics.highestCategory}</p>
              <Badge variant="secondary" className="inline-flex items-center gap-1">
                <ArrowUpRight className="h-3.5 w-3.5" />
                Active
              </Badge>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Largest single expense</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-lg font-semibold">${summaryMetrics.largestExpense.toFixed(2)}</p>
              <p className="text-sm text-muted-foreground">{summaryMetrics.largestExpenseNotes}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Month-over-month</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-lg font-semibold">On Track</p>
              <Badge className="inline-flex items-center gap-1 bg-emerald-600 text-white hover:bg-emerald-600">
                <Trophy className="h-3.5 w-3.5" />
                <ArrowDownRight className="h-3.5 w-3.5" />
                Improved trend
              </Badge>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}