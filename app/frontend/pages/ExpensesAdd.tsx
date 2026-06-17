import React, { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { Button } from "../components/ui/button";
import { Calendar } from "../components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Checkbox } from "../components/ui/checkbox";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "../components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { format } from "date-fns";
import { CalendarIcon, Lightbulb } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useModelIndex, useModelCreate, useBaseOwnerId } from "@rhino-project/core/hooks";

export default function ExpensesAdd() {
  const navigate = useNavigate();
  const baseOwnerId = useBaseOwnerId();
  const { resources: categoriesData } = useModelIndex('category');
  const categories = categoriesData?.results ?? [];

  const [amount, setAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState<Date | undefined>(new Date());
  const [category, setCategory] = useState("");
  const [notes, setNotes] = useState("");
  const [account, setAccount] = useState("Credit Card");
  const [isBusiness, setIsBusiness] = useState(false);
  const [isRecurring, setIsRecurring] = useState(false);
  const [error, setError] = useState("");

  const { mutate: createExpense, isPending: isSaving } = useModelCreate('expense', {
    onSuccess: () => {
      navigate('/expenses');
    },
    onError: (err: any) => {
      setError(err?.response?.data?.errors?.full_messages?.[0] || err?.response?.data?.errors?.[0] || "Failed to save expense");
    }
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (!category) {
      setError("Please select a category");
      return;
    }

    createExpense({
      amount: parseFloat(amount),
      date: expenseDate ? format(expenseDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
      category_id: parseInt(category),
      notes,
      account,
      business: isBusiness,
      recurring: isRecurring,
      organization_id: baseOwnerId
    });
  };

  return (
    <div className="w-full min-w-0 overflow-x-hidden bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle>Save a new expense</CardTitle>
              <CardDescription>Capture amount, category, and any notes for future reporting.</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit}>
                {error && (
                  <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                    {error}
                  </div>
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      value={amount}
                      onChange={(event) => setAmount(event.target.value)}
                      placeholder="0.00"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button type="button" variant="outline" className="w-full justify-start text-left font-normal">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {expenseDate ? format(expenseDate, "PPP") : "Select date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={expenseDate} onSelect={setExpenseDate} initialFocus />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat: any) => (
                          <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Account</Label>
                    <Select value={account} onValueChange={setAccount}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose account" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Credit Card">Credit Card</SelectItem>
                        <SelectItem value="Debit Card">Debit Card</SelectItem>
                        <SelectItem value="Bank Account">Bank Account</SelectItem>
                        <SelectItem value="Cash">Cash</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Optional details"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-2 text-sm text-foreground">
                    <Checkbox checked={isBusiness} onCheckedChange={(checked) => setIsBusiness(Boolean(checked))} />
                    Business expense
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-foreground">
                    <Checkbox checked={isRecurring} onCheckedChange={(checked) => setIsRecurring(Boolean(checked))} />
                    Recurring payment
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <Button type="submit" disabled={isSaving}>{isSaving ? "Saving..." : "Save Expense"}</Button>
                  <Button type="button" variant="outline" asChild>
                    <Link to="/expenses">Cancel</Link>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick hints</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Alert>
                <Lightbulb className="h-4 w-4" />
                <AlertTitle>Add notes for tax deductions</AlertTitle>
                <AlertDescription>Clear merchant notes make filtering easier during reporting.</AlertDescription>
              </Alert>
              <Alert>
                <Lightbulb className="h-4 w-4" />
                <AlertTitle>Mark recurring payments</AlertTitle>
                <AlertDescription>Recurring tags improve budget forecasting and reminders.</AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}