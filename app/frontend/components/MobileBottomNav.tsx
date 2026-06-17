import { BarChart3, LayoutDashboard, Receipt, Tags, Wallet } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import { useLocation, useNavigate } from "react-router-dom";

export default function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  const tabCandidates = ["/", "/expenses", "/budgets", "/reports", "/categories"];
  const activeTab = tabCandidates.find((path) => location.pathname === path || location.pathname.startsWith(`${path}/`)) ?? "/";

  const handleTabChange = (value: string) => {
    navigate(value);
  };

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background md:hidden">
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid h-14 w-full grid-cols-5 rounded-none bg-background">
          <TabsTrigger value="/" className="flex flex-col gap-0.5 text-[11px]">
            <LayoutDashboard className="h-3.5 w-3.5" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="/expenses" className="flex flex-col gap-0.5 text-[11px]">
            <Receipt className="h-3.5 w-3.5" />
            Expenses
          </TabsTrigger>
          <TabsTrigger value="/budgets" className="flex flex-col gap-0.5 text-[11px]">
            <Wallet className="h-3.5 w-3.5" />
            Budgets
          </TabsTrigger>
          <TabsTrigger value="/reports" className="flex flex-col gap-0.5 text-[11px]">
            <BarChart3 className="h-3.5 w-3.5" />
            Reports
          </TabsTrigger>
          <TabsTrigger value="/categories" className="flex flex-col gap-0.5 text-[11px]">
            <Tags className="h-3.5 w-3.5" />
            Categories
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </nav>
  );
}