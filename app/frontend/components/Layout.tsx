import { BarChart3, LayoutDashboard, Receipt, Tags, Wallet } from "lucide-react";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "./ui/breadcrumb";
import { Separator } from "./ui/separator";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger } from "./ui/sidebar";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";

import AddExpenseFab from "./AddExpenseFab";
import AppFooter from "./AppFooter";
import AppHeader from "./AppHeader";
import MobileBottomNav from "./MobileBottomNav";

export default function Layout() {
  const location = useLocation();

  const navItems = [
    { label: "Dashboard", route: "/", icon: LayoutDashboard },
    { label: "Expenses", route: "/expenses", icon: Receipt },
    { label: "Budgets", route: "/budgets", icon: Wallet },
    { label: "Reports", route: "/reports", icon: BarChart3 },
    { label: "Categories", route: "/categories", icon: Tags },
  ];

  const navigationLinks = navItems.map((item) => ({
    ...item,
    isActive: location.pathname === item.route || (item.route !== "/" && location.pathname.startsWith(`${item.route}/`)),
  }));

  const crumbs = location.pathname
    .split("/")
    .filter(Boolean)
    .map((segment, index, allSegments) => {
      const path = `/${allSegments.slice(0, index + 1).join("/")}`;
      const label = segment
        .split("-")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");

      return { path, label };
    });

  return (
    <SidebarProvider>
      <div className="flex min-h-svh w-full min-w-0 bg-background text-foreground">
        <Sidebar collapsible="icon" variant="inset">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="px-2 py-3 text-sm font-semibold">Expense Tracker System</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navigationLinks.map((item) => (
                    <SidebarMenuItem key={item.route}>
                      <SidebarMenuButton asChild isActive={item.isActive} tooltip={item.label}>
                        <NavLink to={item.route}>
                          <item.icon />
                          <span>{item.label}</span>
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="text-xs text-muted-foreground">Budget smarter daily</SidebarFooter>
          <SidebarRail />
        </Sidebar>

        <SidebarInset className="min-w-0 bg-muted/30">
          <div className="flex min-h-svh flex-col">
            <div className="flex h-12 items-center gap-2 border-b border-border bg-background px-4 sm:px-6">
              <SidebarTrigger />
              <Separator orientation="vertical" className="h-4" />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link to="/">Dashboard</Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  {crumbs.length > 0 ? <BreadcrumbSeparator /> : null}
                  {crumbs.map((crumb, index) => {
                    const isLast = index === crumbs.length - 1;
                    return (
                      <BreadcrumbItem key={crumb.path}>
                        {isLast ? (
                          <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                        ) : (
                          <>
                            <BreadcrumbLink asChild>
                              <Link to={crumb.path}>{crumb.label}</Link>
                            </BreadcrumbLink>
                            <BreadcrumbSeparator />
                          </>
                        )}
                      </BreadcrumbItem>
                    );
                  })}
                </BreadcrumbList>
              </Breadcrumb>
            </div>
            <AppHeader title="Expense Tracker System" />
            <div className="w-full min-w-0 flex-1 px-4 py-4 pb-24 sm:px-6 md:pb-6">
              <Outlet />
            </div>
            <AppFooter />
          </div>
          <MobileBottomNav />
          <AddExpenseFab />
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}