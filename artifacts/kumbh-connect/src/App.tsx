import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth";
import { I18nProvider } from "@/lib/i18n";
import { RequireAuth } from "@/components/RequireAuth";
import LandingPage from "@/pages/landing";
import RegisterPage from "@/pages/register";
import DashboardPage from "@/pages/dashboard";
import ChatPage from "@/pages/chat";
import SosPage from "@/pages/sos";
import QrPage from "@/pages/qr";
import ScanPage from "@/pages/scan";
import AdminPage from "@/pages/admin";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/register" component={RegisterPage} />
      <Route path="/dashboard">
        <RequireAuth>
          <DashboardPage />
        </RequireAuth>
      </Route>
      <Route path="/chat">
        <RequireAuth>
          <ChatPage />
        </RequireAuth>
      </Route>
      <Route path="/sos">
        <RequireAuth>
          <SosPage />
        </RequireAuth>
      </Route>
      <Route path="/qr">
        <RequireAuth>
          <QrPage />
        </RequireAuth>
      </Route>
      <Route path="/scan/:token" component={ScanPage} />
      <Route path="/admin" component={AdminPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <I18nProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </I18nProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
