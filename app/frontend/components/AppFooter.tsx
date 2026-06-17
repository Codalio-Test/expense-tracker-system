import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";

export default function AppFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-card text-muted-foreground">
      <Separator />
      <div className="flex flex-col gap-3 px-4 py-4 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>© 2026 Expense Tracker System. Stay on budget.</p>
        <div className="flex items-center gap-1">
          <Button variant="link" size="sm" asChild>
            <Link to="/">Privacy</Link>
          </Button>
          <Button variant="link" size="sm" asChild>
            <Link to="/">Support</Link>
          </Button>
        </div>
      </div>
    </footer>
  );
}