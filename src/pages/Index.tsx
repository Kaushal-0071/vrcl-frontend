import { SignInButton, SignedIn, SignedOut } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { Terminal } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Terminal className="h-6 w-6" />
            <span className="font-mono font-semibold text-lg">Deploy</span>
          </div>
          <SignedIn>
            <Button onClick={() => navigate("/dashboard")} variant="outline">
              Dashboard
            </Button>
          </SignedIn>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6">
        <div className="max-w-3xl text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-mono font-bold tracking-tight">
              Deploy Your Projects
              <br />
              <span className="text-muted-foreground">Instantly</span>
            </h1>
            <p className="text-xl text-muted-foreground font-mono max-w-2xl mx-auto">
              Connect your Git repository and deploy with a single click.
              Real-time logs and instant deployments.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <SignedOut>
              <SignInButton mode="modal">
                <Button size="lg" className="font-mono text-base px-8">
                  Get Started →
                </Button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <Button 
                size="lg" 
                className="font-mono text-base px-8"
                onClick={() => navigate("/dashboard")}
              >
                Go to Dashboard →
              </Button>
            </SignedIn>
          </div>

          <div className="pt-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="space-y-2">
              <div className="font-mono font-semibold">Fast Deployments</div>
              <p className="text-sm text-muted-foreground font-mono">
                Deploy in seconds with our optimized build pipeline
              </p>
            </div>
            <div className="space-y-2">
              <div className="font-mono font-semibold">Real-time Logs</div>
              <p className="text-sm text-muted-foreground font-mono">
                Monitor your deployment progress with live log streaming
              </p>
            </div>
            <div className="space-y-2">
              <div className="font-mono font-semibold">Git Integration</div>
              <p className="text-sm text-muted-foreground font-mono">
                Connect any Git repository and deploy automatically
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-border py-6">
        <div className="container mx-auto px-6 text-center text-sm text-muted-foreground font-mono">
          © 2025 Deploy Platform
        </div>
      </footer>
    </div>
  );
};

export default Index;
