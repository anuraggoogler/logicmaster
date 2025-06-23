import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import AuthPage from "@/pages/auth-page";
import UserManagement from "@/pages/UserManagement";
import { ThemeProvider } from "next-themes";

function Router() {
  const { user, isLoading } = useAuth();
  
  console.log("Router: user =", user, "isLoading =", isLoading);

  if (isLoading) {
    console.log("Router: showing loading spinner");
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  console.log("Router: rendering routes, user authenticated =", !!user);

  return (
    <Switch>
      {!user ? (
        <>
          <Route path="/" component={AuthPage} />
          <Route path="/auth" component={AuthPage} />
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/leads-quotes" component={Home} />
          <Route path="/customers" component={Home} />
          <Route path="/carriers" component={Home} />
          <Route path="/orders" component={Home} />
          <Route path="/dispatches" component={Home} />
          <Route path="/invoices" component={Home} />
          <Route path="/followups" component={Home} />
          <Route path="/users" component={UserManagement} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  console.log("App component rendering");
  
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem
        disableTransitionOnChange
      >
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
