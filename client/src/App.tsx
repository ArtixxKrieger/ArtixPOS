import { Suspense } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ErrorBoundary } from "@/components/error-boundary";
import { BlePrinterProvider } from "@/lib/ble-printer-context";
import { VercelAnalytics } from "@/lib/lazy-pages";
import { queryClient } from "./lib/queryClient";
import { useNativeDeepLink } from "./app/deep-link";
import { useGlobalDarkMode } from "./app/use-global-dark-mode";
import { Router } from "./app/routers/router";

function App() {
  useNativeDeepLink();
  useGlobalDarkMode();

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <BlePrinterProvider>
            <Router />
          </BlePrinterProvider>
        </TooltipProvider>
      </QueryClientProvider>
      {import.meta.env.PROD && (
        <Suspense fallback={null}>
          <VercelAnalytics />
        </Suspense>
      )}
    </ErrorBoundary>
  );
}

export default App;
