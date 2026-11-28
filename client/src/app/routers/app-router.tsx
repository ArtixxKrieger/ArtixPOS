import { Suspense, useEffect, useRef, useState, type ComponentType } from "react";
import { Redirect, Route, Switch, useLocation } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { useAuth } from "@/hooks/use-auth";
import { useSettings, consumeLoadingGateSignal } from "@/hooks/use-settings";
import { useBranchTheme } from "@/hooks/use-branch-theme";
import {
  Dashboard,
  PendingOrders,
  Settings,
  NotificationPreferences,
  Analytics,
  Products,
  Onboarding,
  IngredientsPage,
} from "@/lib/lazy-pages";
import {
  CashierGuard,
  POSWithSetupGuard,
  ProGuard,
  TransactionsRoute,
  AdminRoute,
  AdminBranchesRoute,
  AdminUsersRoute,
  AdminAnalyticsRoute,
  AdminAuditLogsRoute,
  AdminPermissionsRoute,
  CustomersRoute,
  ExpensesRoute,
  ShiftsRoute,
  DiscountCodesRoute,
  RefundsRoute,
  TablesRoute,
  KitchenRoute,
  SuppliersRoute,
  PurchasesRoute,
  TimeClockRoute,
  AppointmentsRoute,
  StaffRoute,
  RoomsRoute,
  MembershipsRoute,
  PrintSettingsRoute,
  HardwareSettingsRoute,
  LoyaltyRoute,
  WifiVouchersRoute,
  PayrollRoute,
  SchedulesRoute,
  BIRRoute,
  BIRAuditLogRoute,
  ExpiryRoute,
  InventoryRoute,
  BillingRoute,
  FeaturesRoute,
} from "@/lib/route-guards";
import NotFound from "@/pages/not-found";
import { LoadingScreen } from "../loading-screen";
import { PersistentRoute } from "../persistent-route";
import { useRoutePreloader } from "../use-route-preloader";
import { HANDLED_PATHS, pageFallback } from "../constants";
import { _ts } from "../use-auth-tracer";

type GuardedRoute = { path: string; component: ComponentType };

const GUARDED_ROUTES: GuardedRoute[] = [
  { path: "/transactions", component: TransactionsRoute },
  { path: "/admin", component: AdminRoute },
  { path: "/admin/branches", component: AdminBranchesRoute },
  { path: "/admin/users", component: AdminUsersRoute },
  { path: "/admin/analytics", component: AdminAnalyticsRoute },
  { path: "/admin/audit-logs", component: AdminAuditLogsRoute },
  { path: "/admin/permissions", component: AdminPermissionsRoute },
  { path: "/customers", component: CustomersRoute },
  { path: "/expenses", component: ExpensesRoute },
  { path: "/shifts", component: ShiftsRoute },
  { path: "/discount-codes", component: DiscountCodesRoute },
  { path: "/refunds", component: RefundsRoute },
  { path: "/tables", component: TablesRoute },
  { path: "/kitchen", component: KitchenRoute },
  { path: "/suppliers", component: SuppliersRoute },
  { path: "/purchases", component: PurchasesRoute },
  { path: "/timeclock", component: TimeClockRoute },
  { path: "/appointments", component: AppointmentsRoute },
  { path: "/staff", component: StaffRoute },
  { path: "/rooms", component: RoomsRoute },
  { path: "/memberships", component: MembershipsRoute },
  { path: "/print-settings", component: PrintSettingsRoute },
  { path: "/hardware-settings", component: HardwareSettingsRoute },
  { path: "/loyalty", component: LoyaltyRoute },
  { path: "/wifi-vouchers", component: WifiVouchersRoute },
  { path: "/payroll", component: PayrollRoute },
  { path: "/schedules", component: SchedulesRoute },
  { path: "/bir", component: BIRRoute },
  { path: "/bir-audit-log", component: BIRAuditLogRoute },
  { path: "/expiry", component: ExpiryRoute },
  { path: "/inventory", component: InventoryRoute },
  {
    path: "/ingredients",
    component: () => <ProGuard url="/ingredients" component={IngredientsPage} />,
  },
  { path: "/billing", component: BillingRoute },
  { path: "/features", component: FeaturesRoute },
];

export function AppRouter() {
  const { data: settings, isLoading: settingsLoading, isError: settingsError } = useSettings();
  const { user } = useAuth();
  const [location] = useLocation();
  useRoutePreloader();
  useBranchTheme();

  const settingsEverLoaded = useRef(settings !== undefined || consumeLoadingGateSignal());
  if (!settingsEverLoaded.current && settings !== undefined) {
    settingsEverLoaded.current = true;
  }

  const [settingsTimedOut, setSettingsTimedOut] = useState(false);
  useEffect(() => {
    if (settingsEverLoaded.current || !settingsLoading) return;
    const t = setTimeout(() => setSettingsTimedOut(true), 4_000);
    return () => clearTimeout(t);
  }, [settingsLoading]);

  useEffect(() => {
    document
      .getElementById("app-scroll")
      ?.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location]);

  if (!settingsEverLoaded.current && settingsLoading && !settingsTimedOut) {
    console.log(
      `[tracer ${_ts()}] AppRouter→LoadingScreen (settingsLoading=${settingsLoading} everLoaded=${settingsEverLoaded.current})`,
    );
    return <LoadingScreen />;
  }

  const onboardedKey = user?.id ? `artix-onboarded-${user.id}` : null;
  const alreadyOnboarded = onboardedKey ? localStorage.getItem(onboardedKey) === "1" : false;

  if (onboardedKey && settings?.onboardingComplete) {
    localStorage.setItem(onboardedKey, "1");
  }

  const needsOnboarding =
    !settingsError &&
    settings !== undefined &&
    settings !== null &&
    !settings?.onboardingComplete &&
    !alreadyOnboarded &&
    !user?.tenantId;

  if (needsOnboarding && location !== "/onboarding") {
    return <Redirect to="/onboarding" />;
  }

  if (settings !== undefined && !needsOnboarding && location === "/onboarding") {
    return <Redirect to="/" />;
  }

  if (location === "/onboarding") {
    return (
      <Suspense fallback={pageFallback}>
        <Onboarding />
      </Suspense>
    );
  }

  return (
    <AppLayout>
      {location === "/" && (
        <Suspense fallback={pageFallback}>
          <Dashboard />
        </Suspense>
      )}
      <PersistentRoute path="/pos" currentPath={location}>
        <Suspense fallback={pageFallback}>
          <POSWithSetupGuard />
        </Suspense>
      </PersistentRoute>
      <PersistentRoute path="/pending" currentPath={location}>
        <Suspense fallback={pageFallback}>
          <PendingOrders />
        </Suspense>
      </PersistentRoute>
      {location === "/settings" && (
        <Suspense fallback={pageFallback}>
          <Settings />
        </Suspense>
      )}
      <Route path="/settings/notifications">
        <Suspense fallback={pageFallback}>
          <NotificationPreferences />
        </Suspense>
      </Route>
      {location === "/analytics" && (
        <Suspense fallback={pageFallback}>
          <CashierGuard component={Analytics} />
        </Suspense>
      )}
      {location === "/products" && (
        <Suspense fallback={pageFallback}>
          <Products />
        </Suspense>
      )}

      {!HANDLED_PATHS.has(location) && (
        <Suspense fallback={pageFallback}>
          <Switch>
            {GUARDED_ROUTES.map(({ path, component }) => (
              <Route key={path} path={path} component={component} />
            ))}
            <Route component={NotFound} />
          </Switch>
        </Suspense>
      )}
    </AppLayout>
  );
}
