import { SignedIn, SignedOut, UserButton, useUser } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Terminal, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://api-vrcl.onrender.com";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const { toast } = useToast();
  
  const [projectName, setProjectName] = useState("");
  const [gitUrl, setGitUrl] = useState("");
  const [isDeploying, setIsDeploying] = useState(false);
  const [deploymentId, setDeploymentId] = useState<string | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [deploymentUrl, setDeploymentUrl] = useState<string | null>(null);

  // Sync user with backend on mount
  useEffect(() => {
    if (user) {
      fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: user.id,
          email: user.primaryEmailAddress?.emailAddress,
          name: user.fullName || user.firstName || "User",
        }),
      }).catch(error => console.error("Failed to sync user:", error));
    }
  }, [user]);

  // Poll logs every 3 seconds when we have a deployment
  useEffect(() => {
    if (!deploymentId) return;

    const fetchLogs = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/logs/${deploymentId}`);
        const data = await response.json();
        if (data.logs) {
          setLogs(data.logs);
        }
      } catch (error) {
        console.error("Error fetching logs:", error);
      }
    };

    fetchLogs();
    const interval = setInterval(fetchLogs, 2000);

    return () => clearInterval(interval);
  }, [deploymentId]);

  const handleDeploy = async () => {
    if (!projectName.trim() || !gitUrl.trim()) {
      toast({
        title: "Missing fields",
        description: "Please enter both project name and Git URL",
        variant: "destructive",
      });
      return;
    }

    setIsDeploying(true);
    setLogs([]);
    setDeploymentUrl(null);

    try {
      // Create project
      const createResponse = await fetch(`${API_BASE_URL}/project`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: projectName,
          gitURL: gitUrl,
          userid: user?.id,
        }),
      });

      if (!createResponse.ok) throw new Error("Failed to create project");

      const createData = await createResponse.json();
      const projectId = createData.data[0].id;

      toast({
        title: "Project created",
        description: "Starting deployment...",
      });

      // Deploy project
      const deployResponse = await fetch(`${API_BASE_URL}/deploy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId }),
      });

      if (!deployResponse.ok) throw new Error("Failed to deploy project");

      const deployData = await deployResponse.json();
      setDeploymentId(projectId);
      setDeploymentUrl(deployData.data.url);

      toast({
        title: "Deployment started",
        description: "Your project is being deployed. Check logs below.",
      });
    } catch (error) {
      console.error("Deployment error:", error);
      toast({
        title: "Deployment failed",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    } finally {
      setIsDeploying(false);
    }
  };

  return (
    <>
      <SignedOut>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="font-mono">Access Denied</CardTitle>
              <CardDescription className="font-mono">
                Please sign in to access the dashboard
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => navigate("/")} className="w-full font-mono">
                Go to Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </SignedOut>

      <SignedIn>
        <div className="min-h-screen bg-background">
          <header className="border-b border-border">
            <div className="container mx-auto px-6 py-4 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Terminal className="h-6 w-6" />
                  <span className="font-mono font-semibold text-lg">Deploy</span>
                </div>
                <nav className="flex gap-4">
                  <Button
                    variant="ghost"
                    onClick={() => navigate("/dashboard")}
                    className="font-mono"
                  >
                    Deploy
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => navigate("/projects")}
                    className="font-mono"
                  >
                    Projects
                  </Button>
                </nav>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm font-mono text-muted-foreground">
                  {user?.primaryEmailAddress?.emailAddress}
                </span>
                <UserButton afterSignOutUrl="/" />
              </div>
            </div>
          </header>

          <main className="container mx-auto px-6 py-8 space-y-8">
            <div>
              <h1 className="text-3xl font-mono font-bold mb-2">Dashboard</h1>
              <p className="text-muted-foreground font-mono">
                Deploy your projects from Git repositories
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="font-mono">Deploy New Project</CardTitle>
                <CardDescription className="font-mono">
                  Enter your project details to start a deployment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="project-name" className="font-mono">
                    Project Name
                  </Label>
                  <Input
                    id="project-name"
                    placeholder="my-awesome-project"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    className="font-mono"
                    disabled={isDeploying}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="git-url" className="font-mono">
                    Git Repository URL
                  </Label>
                  <Input
                    id="git-url"
                    placeholder="https://github.com/username/repo.git"
                    value={gitUrl}
                    onChange={(e) => setGitUrl(e.target.value)}
                    className="font-mono"
                    disabled={isDeploying}
                  />
                </div>

                <Button
                  onClick={handleDeploy}
                  disabled={isDeploying}
                  className="w-full font-mono"
                >
                  {isDeploying ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Deploying...
                    </>
                  ) : (
                    "Deploy Project"
                  )}
                </Button>
              </CardContent>
            </Card>

            {deploymentUrl && (
              <Card>
                <CardHeader>
                  <CardTitle className="font-mono">Deployment URL</CardTitle>
                </CardHeader>
                <CardContent>
                  <a
                    href={deploymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-sm text-primary hover:underline break-all"
                  >
                    {deploymentUrl}
                  </a>
                </CardContent>
              </Card>
            )}

            {deploymentId && (
              <Card>
                <CardHeader>
                  <CardTitle className="font-mono">Deployment Logs</CardTitle>
                  <CardDescription className="font-mono">
                    Updating every 3 seconds
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted rounded-lg p-4 h-96 overflow-y-auto font-mono text-sm">
                    {logs.length === 0 ? (
                      <div className="text-muted-foreground">
                        Waiting for logs...
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {logs.map((log, index) => (
                          <div key={log.event_id || index} className="text-foreground">
                            <span className="text-muted-foreground">
                              [{new Date(log.timestamp).toLocaleTimeString()}]
                            </span>{" "}
                            {log.log}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </main>
        </div>
      </SignedIn>
    </>
  );
};

export default Dashboard;
