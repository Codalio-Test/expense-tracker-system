import React from 'react';
import { useRhinoConfig } from '@rhino-project/core/config';
import {
  ErrorBoundary as RollbarErrorBounday,
  Provider as RollbarProvider
} from '@rollbar/react';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import FavIcon from './assets/images/favicon.png';
import { Helmet } from 'react-helmet';
import { RhinoProvider, useRhinoContext } from '@rhino-project/core';
import { RhinoDevTool } from '@rhino-project/ui-heroui';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { AppOwnerProvider } from './contexts/AppOwnerProvider';
import { useUser, useHasRoleIn } from '@rhino-project/core/hooks';

// Import the generated models
import { components } from './models/models';

declare module '@rhino-project/core' {
  type SchemaToResource = {
    [K in keyof components['schemas']]: components['schemas'][K];
  };

  interface Resources extends SchemaToResource {}
}

// Import pages
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Expenses from './pages/Expenses';
import ExpensesAdd from './pages/ExpensesAdd';
import ExpenseDetail from './pages/ExpenseDetail';
import Budgets from './pages/Budgets';
import BudgetsManage from './pages/BudgetsManage';
import BudgetDetail from './pages/BudgetDetail';
import Reports from './pages/Reports';
import ReportsView from './pages/ReportsView';
import Categories from './pages/Categories';
import CategoriesManage from './pages/CategoriesManage';

// Import auth pages
import SignIn from './pages/auth/SignIn';
import SignUp from './pages/auth/SignUp';
import ResetPassword from './pages/auth/ResetPassword';

// Authenticated Route Guard
const AuthenticatedRoute = () => {
  const user = useUser();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/auth/signin" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

// Non-Authenticated Route Guard (for login/signup)
const NonAuthenticatedRoute = () => {
  const user = useUser();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  if (user) {
    return <Navigate to={from} replace />;
  }

  return <Outlet />;
};

// Role Protected Route Guard
const RoleProtectedRoute = ({ roles, children }: { roles: string[]; children: React.ReactNode }) => {
  const hasRole = useHasRoleIn(roles);

  if (!hasRole) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const RootUI = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Auth Routes */}
        <Route element={<NonAuthenticatedRoute />}>
          <Route path="/auth/signin" element={<SignIn />} />
          <Route path="/auth/signup" element={<SignUp />} />
          <Route path="/auth/reset-password" element={<ResetPassword />} />
        </Route>

        {/* Authenticated Routes wrapped in AppOwnerProvider and Layout */}
        <Route element={<AuthenticatedRoute />}>
          <Route element={<AppOwnerProvider><Layout /></AppOwnerProvider>}>
            <Route path="/" element={<Landing />} />
            <Route path="/expenses" element={<RoleProtectedRoute roles={['user', 'admin']}><Expenses /></RoleProtectedRoute>} />
            <Route path="/expenses/add" element={<RoleProtectedRoute roles={['user', 'admin']}><ExpensesAdd /></RoleProtectedRoute>} />
            <Route path="/expenses/:id" element={<RoleProtectedRoute roles={['user', 'admin']}><ExpenseDetail /></RoleProtectedRoute>} />
            <Route path="/budgets" element={<RoleProtectedRoute roles={['user', 'admin']}><Budgets /></RoleProtectedRoute>} />
            <Route path="/budgets/manage" element={<RoleProtectedRoute roles={['user', 'admin']}><BudgetsManage /></RoleProtectedRoute>} />
            <Route path="/budgets/:id" element={<RoleProtectedRoute roles={['user', 'admin']}><BudgetDetail /></RoleProtectedRoute>} />
            <Route path="/reports" element={<RoleProtectedRoute roles={['user', 'admin']}><Reports /></RoleProtectedRoute>} />
            <Route path="/reports/view" element={<RoleProtectedRoute roles={['user', 'admin']}><ReportsView /></RoleProtectedRoute>} />
            <Route path="/categories" element={<RoleProtectedRoute roles={['user', 'admin']}><Categories /></RoleProtectedRoute>} />
            <Route path="/categories/manage" element={<RoleProtectedRoute roles={['user', 'admin']}><CategoriesManage /></RoleProtectedRoute>} />
          </Route>
        </Route>

        {/* Catch-all wildcard route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

const Root = () => {
  const {
    appName,
    env: { ROLLBAR_ACCESS_TOKEN, ROLLBAR_ENV, ROLLBAR_ENABLED }
  } = useRhinoConfig();
  const rollbarConfig = {
    accessToken: ROLLBAR_ACCESS_TOKEN,
    environment: ROLLBAR_ENV,
    enabled: ROLLBAR_ENABLED,
    captureUncaught: true,
    captureUnhandledRejections: true
  };

  return (
    <RhinoProvider>
      <RollbarProvider config={rollbarConfig}>
        <RollbarErrorBounday>
          <RhinoDevTool />
          <ReactQueryDevtools
            initialIsOpen={false}
            buttonPosition="bottom-right"
            position="bottom"
          />
          <Helmet>
            <title>{appName}</title>
            <link rel="icon" type="image/png" sizes="16x16" href={FavIcon} />
          </Helmet>

          <RootUI />
        </RollbarErrorBounday>
      </RollbarProvider>
    </RhinoProvider>
  );
};

export default Root;
