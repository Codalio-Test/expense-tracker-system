import { Wallet } from "lucide-react";
import { Button } from "./ui/button";
import { Link } from "react-router-dom";

export default function Header() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
          <Wallet className="h-4 w-4 text-primary" />
          Expense Tracker System
        </Link>
        <Button asChild size="sm">
          <Link to="/expenses/add">Add Expense</Link>
        </Button>
      </div>
    </header>
  );
}