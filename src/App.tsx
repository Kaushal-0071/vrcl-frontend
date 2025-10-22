import { ClerkProvider, SignedIn, SignedOut } from "@clerk/clerk-react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY 

const App = () => {
  // If no valid Clerk key is configured, show setup instructions
  if (!CLERK_PUBLISHABLE_KEY) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="max-w-2xl space-y-6 text-center">
          <h1 className="text-3xl font-mono font-bold">Clerk Setup Required</h1>
          <p className="text-muted-foreground font-mono">
            To use this application, you need to configure Clerk authentication.
          </p>
          <div className="bg-muted p-6 rounded-lg text-left space-y-4 font-mono text-sm">
            <div>
              <strong>Step 1:</strong> Go to{" "}
              <a 
                href="https://dashboard.clerk.com/sign-up" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                dashboard.clerk.com
              </a>
            </div>
            <div>
              <strong>Step 2:</strong> Create a new application
            </div>
            <div>
              <strong>Step 3:</strong> Copy your Publishable Key
            </div>
            <div>
              <strong>Step 4:</strong> Replace <code>pk_test_YOUR_KEY_HERE</code> in src/App.tsx with your actual key
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/projects" element={<Projects />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
};

export default App;
