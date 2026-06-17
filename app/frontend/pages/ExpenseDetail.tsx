import React, { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/ui/accordion";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Separator } from "../components/ui/separator";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { useModelShow, useModelDelete, useModelUpdate } from "@rhino-project/core/hooks";
import { useQueryClient } from "@tanstack/react-query";

import { Trash2, Edit, Check, X } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

export default function ExpenseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { resource: expense, isPending } = useModelShow('expense', id ? parseInt(id) : null, {
    queryOptions: { enabled: !!id }
  });

  const { mutate: deleteExpense } = useModelDelete('expense', {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expense'] });
      navigate("/expenses");
    }
  });

  const { mutate: updateExpense } = useModelUpdate('expense', {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expense', id ? parseInt(id) : null] });
      setIsEditing(false);
    }
  });

  const [isEditing, setIsEditing] = useState(false);
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");

  React.useEffect(() => {
    if (expense) {
      setAmount(expense.amount.toString());
      setNotes(expense.notes || "");
    }
  }, [expense]);

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this expense?")) {
      deleteExpense({ id: parseInt(id!) });
    }
  };

  const handleSave = () => {
    updateExpense({
      id: parseInt(id!),
      amount: parseFloat(amount),
      notes
    });
  };

  if (isPending || !expense) {
    return <div className="flex h-64 items-center justify-center">Loading expense details...</div>;
  }

  return (
    <div className="w-full min-w-0 bg-background text-foreground overflow-x-hidden">
      <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle>Expense #{id}</CardTitle>
              <CardDescription>Review and manage this entry.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{expense.category?.name || "Uncategorized"}</Badge>
                <Badge variant="secondary">{expense.recurring ? "Recurring" : "One-time"}</Badge>
                {expense.business ? <Badge variant="outline">Business</Badge> : null}
              </div>

              {isEditing ? (
                <div className="space-y-4 border border-border p-4 rounded-lg">
                  <div className="space-y-2">
                    <Label htmlFor="edit-amount">Amount</Label>
                    <Input
                      id="edit-amount"
                      type="number"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-notes">Notes</Label>
                    <Textarea
                      id="edit-notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleSave}>
                      <Check className="mr-1 h-4 w-4" /> Save
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setIsEditing(false)}>
                      <X className="mr-1 h-4 w-4" /> Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Amount</p>
                    <p className="text-2xl font-semibold text-foreground">${parseFloat(expense.amount).toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Date</p>
                    <p className="font-medium text-foreground">{expense.date}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-xs text-muted-foreground">Notes</p>
                    <p className="font-medium text-foreground">{expense.notes || "No notes"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Account</p>
                    <p className="font-medium text-foreground">{expense.account || "N/A"}</p>
                  </div>
                </div>
              )}

              <Separator />

              <div className="flex flex-wrap gap-2">
                {!isEditing && (
                  <Button variant="outline" onClick={() => setIsEditing(true)}>
                    <Edit className="mr-1 h-4 w-4" /> Edit
                  </Button>
                )}
                <Button variant="destructive" onClick={handleDelete}>
                  <Trash2 className="mr-1 h-4 w-4" />
                  Delete
                </Button>
                <Button asChild variant="ghost">
                  <Link to="/expenses">Back to Expenses</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Audit Trail</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible>
                <AccordionItem value="created">
                  <AccordionTrigger>Created</AccordionTrigger>
                  <AccordionContent>Added on {expense.created_at ? format(new Date(expense.created_at), "PPP") : "N/A"}.</AccordionContent>
                </AccordionItem>
                <AccordionItem value="updated">
                  <AccordionTrigger>Updated</AccordionTrigger>
                  <AccordionContent>Last updated on {expense.updated_at ? format(new Date(expense.updated_at), "PPP") : "N/A"}.</AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}