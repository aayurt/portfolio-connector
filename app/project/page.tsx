"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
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
          <div key={i} className="h-16 rounded-xl bg-card border border-border animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Projects</h1>
          <p className="text-sm text-text-muted">{projects.length} projects</p>
        </div>
        <button
          onClick={() => router.push("/project/new")}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white text-sm hover:bg-accent-hover transition-colors"
        >
          <Plus size={16} />
          New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="p-8 text-center text-text-muted text-sm rounded-xl bg-card border border-border">
          No projects yet. Create your first one.
        </div>
      ) : (
        <div className="space-y-2">
          {projects.map((project) => (
            <div
              key={project.id}
              className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border hover:border-accent/30 transition-colors group"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm truncate">{project.title}</span>
                  {project.status === "draft" && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-yellow-500/10 text-yellow-400 shrink-0">
                      Draft
                    </span>
                  )}
                </div>
                <div className="text-xs text-text-muted mt-1">/{project.slug}</div>
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => router.push(`/project/${project.id}`)}
                  className="p-2 rounded-lg hover:bg-input text-text-muted hover:text-text transition-colors"
                  title="Edit"
                >
                  <Pencil size={15} />
                </button>
                <button
                  onClick={() => handleDelete(project.id)}
                  className="p-2 rounded-lg hover:bg-input text-text-muted hover:text-red-400 transition-colors"
                  title="Delete"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
