import { SignedIn, SignedOut, UserButton, useUser } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Terminal, Trash2, ExternalLink, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://api-vrcl.onrender.com";

interface Project {
  id: string;
  name: string;
  git_url: string;
  sub_domain: string;
  custom_domain: string | null;
  status: string;
  created_at: string;
}

const Projects = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const { toast } = useToast();
  
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteProjectId, setDeleteProjectId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    if (user?.id) {
      fetchProjects();
    }
  }, [user]);

  // Poll logs when a project is selected
  useEffect(() => {
    if (!selectedProjectId) return;

    const fetchLogs = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/logs/${selectedProjectId}`);
        const data = await response.json();
        if (data.logs) {
          setLogs(data.logs);
        }
      } catch (error) {
        console.error("Error fetching logs:", error);
      }
    };

    fetchLogs();
    const interval = setInterval(fetchLogs, 3000);

    return () => clearInterval(interval);
  }, [selectedProjectId]);

  const fetchProjects = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/deployments${user?.id}`);
      const data = await response.json();
      if (data.data) {
        setProjects(data.data);
      }
    } catch (error) {
      console.error("Error fetching projects:", error);
      toast({
        title: "Error",
        description: "Failed to fetch projects",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteProjectId) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/delete/${deleteProjectId}`);
      if (!response.ok) throw new Error("Failed to delete project");

      toast({
        title: "Project deleted",
        description: "Your project has been successfully deleted",
      });

      // Refresh projects list
      await fetchProjects();
    } catch (error) {
      console.error("Delete error:", error);
      toast({
        title: "Delete failed",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setDeleteProjectId(null);
    }
  };

  const getProjectUrl = (project: Project) => {
    if (project.custom_domain) {
      return `http://${project.custom_domain}`;
    }
    return `http://${project.sub_domain}.deploypro.info`;
  };

  return (
    <>
      <SignedOut>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="font-mono">Access Denied</CardTitle>
              <CardDescription className="font-mono">
                Please sign in to access your projects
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
              <h1 className="text-3xl font-mono font-bold mb-2">Your Projects</h1>
              <p className="text-muted-foreground font-mono">
                View and manage all your deployed projects
              </p>
            </div>

            {isLoading ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : projects.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <p className="font-mono text-muted-foreground mb-4">
                    No projects yet. Deploy your first project!
                  </p>
                  <Button onClick={() => navigate("/dashboard")} className="font-mono">
                    Deploy New Project
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="font-mono">All Projects</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="font-mono">Name</TableHead>
                        <TableHead className="font-mono">Status</TableHead>
                        <TableHead className="font-mono">URL</TableHead>
                        <TableHead className="font-mono">Created</TableHead>
                        <TableHead className="font-mono text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {projects.map((project) => (
                        <TableRow
                          key={project.id}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => setSelectedProjectId(project.id)}
                        >
                          <TableCell className="font-mono font-medium">
                            {project.name}
                          </TableCell>
                          <TableCell>
                            <span
                              className={`font-mono text-xs px-2 py-1 rounded ${
                                project.status === "DONE"
                                  ? "bg-green-500/20 text-green-400"
                                  : project.status === "QUEUED"
                                  ? "bg-yellow-500/20 text-yellow-400"
                                  : "bg-gray-500/20 text-gray-400"
                              }`}
                            >
                              {project.status}
                            </span>
                          </TableCell>
                          <TableCell>
                            <a
                              href={getProjectUrl(project)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono text-sm text-primary hover:underline inline-flex items-center gap-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {project.sub_domain}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </TableCell>
                          <TableCell className="font-mono text-sm">
                            {new Date(project.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteProjectId(project.id);
                              }}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            {selectedProjectId && (
              <Card>
                <CardHeader>
                  <CardTitle className="font-mono">
                    Project Logs
                    {projects.find((p) => p.id === selectedProjectId) && (
                      <span className="ml-2 text-muted-foreground text-sm">
                        - {projects.find((p) => p.id === selectedProjectId)?.name}
                      </span>
                    )}
                  </CardTitle>
                  <CardDescription className="font-mono">
                    Updating every 3 seconds
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted rounded-lg p-4 h-96 overflow-y-auto font-mono text-sm">
                    {logs.length === 0 ? (
                      <div className="text-muted-foreground">
                        No logs available yet...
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
                  <div className="mt-4">
                    <Button
                      variant="outline"
                      onClick={() => setSelectedProjectId(null)}
                      className="font-mono"
                    >
                      Close Logs
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </main>
        </div>
      </SignedIn>

      <AlertDialog open={!!deleteProjectId} onOpenChange={() => setDeleteProjectId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-mono">Delete Project</AlertDialogTitle>
            <AlertDialogDescription className="font-mono">
              Are you sure you want to delete this project? This action cannot be undone.
              All files and logs will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-mono" disabled={isDeleting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="font-mono bg-destructive hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default Projects;
