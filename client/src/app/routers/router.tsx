import { Suspense } from "react";
import { Route, Switch } from "wouter";
import Login from "@/pages/login";
import LoginError from "@/pages/login-error";
import ResetPassword from "@/pages/reset-password";
import VerifyEmail from "@/pages/verify-email";
import BranchPublicPage from "@/pages/branch-public";
import StaffPinLogin from "@/pages/staff-pin-login";
import { TermsPage, PrivacyPage } from "@/lib/lazy-pages";
import { ProtectedRouter } from "./protected-router";

export function Router() {
  return (
    <Switch>
      <Route path="/login">
        {() => {
          const params = new URLSearchParams(window.location.search);
          return params.get("error") ? <LoginError /> : <Login />;
        }}
      </Route>
      <Route
        path="/terms"
        component={() => (
          <Suspense fallback={null}>
            <TermsPage />
          </Suspense>
        )}
      />
      <Route
        path="/privacy"
        component={() => (
          <Suspense fallback={null}>
            <PrivacyPage />
          </Suspense>
        )}
      />
      <Route path="/reset-password" component={ResetPassword} />
      <Route path="/b/:id" component={BranchPublicPage} />
      <Route path="/staff-clock-in" component={StaffPinLogin} />
      <Route path="/verify-email" component={VerifyEmail} />
      <Route component={ProtectedRouter} />
    </Switch>
  );
}
