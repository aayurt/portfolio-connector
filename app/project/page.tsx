"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Project } from "@/lib/types";

export default function ProjectList() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const { selectedTenant } = useAuthStore();
  const router = useRouter();

  const fetchProjects = async () => {
    const params = selectedTenant ? `?tenant=${selectedTenant.slug}` : "";
    const res = await fetch(`/api/projects${params}`);
    const data = await res.json();
    setProjects(data.docs || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchProjects();
  }, [selectedTenant]);

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this project?")) return;
    const params = selectedTenant ? `?tenant=${selectedTenant.slug}` : "";
    const res = await fetch(`/api/projects/${id}${params}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Project deleted");
      fetchProjects();
    } else {
      toast.error("Failed to delete");
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Projects</h1>
          <p className="text-sm text-muted-foreground">{projects.length} projects</p>
        </div>
        <Button onClick={() => router.push("/project/new")}>
          <Plus size={16} className="mr-2" />
          New Project
        </Button>
      </div>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            No projects yet. Create your first one.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {projects.map((project) => (
            <Card
              key={project.id}
              className="group hover:border-primary/30 transition-colors"
            >
              <CardContent className="p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm truncate">{project.title}</span>
                    {project.status === "draft" && (
                      <Badge variant="secondary" className="shrink-0 text-[10px] px-1.5 py-0">
                        Draft
                      </Badge>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">/{project.slug}</div>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => router.push(`/project/${project.id}`)}
                  >
                    <Pencil size={14} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 hover:text-destructive"
                    onClick={() => handleDelete(project.id)}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
