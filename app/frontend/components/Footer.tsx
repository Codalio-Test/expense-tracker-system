import { Separator } from "./ui/separator";



export default function Footer() {
  return (
    <footer className="mt-10 border-t border-border bg-card text-muted-foreground">
      <Separator />
      <div className="mx-auto max-w-7xl px-4 py-4 text-xs sm:px-6 lg:px-8">© 2026 Expense Tracker System.</div>
    </footer>
  );
}