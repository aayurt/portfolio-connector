"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { LexicalEditor } from "@/components/editor/LexicalEditor";
import { toast } from "sonner";
import { Save, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import type { Project } from "@/lib/types";

export default function ProjectEditor() {
  const params = useParams();
  const router = useRouter();
  const { selectedTenant } = useAuthStore();
  const isNew = params.id === "new";
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [descriptionJson, setDescriptionJson] = useState<any>(null);
  const [contentJson, setContentJson] = useState<any>(null);

  useEffect(() => {
    if (isNew) return;
    const fetchProject = async () => {
      const p = selectedTenant ? `?tenant=${selectedTenant.slug}` : "";
      const res = await fetch(`/api/projects/${params.id}${p}`);
      if (!res.ok) {
        toast.error("Project not found");
        router.push("/project");
        return;
      }
      const data: Project = await res.json();
      setTitle(data.title || "");
      setSlug(data.slug || "");
      setStatus(data.status || "draft");
      setDescriptionJson(data.description || null);
      setContentJson(data.content || null);
      setLoading(false);
    };
    fetchProject();
  }, [params.id, selectedTenant]);

  const handleDescriptionChange = useCallback((_html: string, json: any) => {
    setDescriptionJson(json);
  }, []);

  const handleContentChange = useCallback((_html: string, json: any) => {
    setContentJson(json);
  }, []);

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    setSaving(true);

    const body: any = {
      title: title.trim(),
      slug: slug.trim() || title.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
      description: descriptionJson,
      content: contentJson,
      status,
    };

    const p = selectedTenant ? `?tenant=${selectedTenant.slug}` : "";

    try {
      if (isNew) {
        const res = await fetch(`/api/projects${p}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error("Failed to create");
        const newProject = await res.json();
        toast.success("Project created");
        router.push(`/project/${newProject.id}`);
      } else {
        const res = await fetch(`/api/projects/${params.id}${p}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error("Failed to update");
        toast.success("Project saved");
      }
    } catch {
      toast.error("Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 max-w-3xl mx-auto">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => router.push("/project")}>
          <ArrowLeft size={16} className="mr-2" />
          Back to projects
        </Button>

        <div className="flex items-center gap-3">
          <Select value={status} onValueChange={(v) => v && setStatus(v as "draft" | "published")}>
            <SelectTrigger className="w-28 h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="published">Published</SelectItem>
            </SelectContent>
          </Select>

          <Button onClick={handleSave} disabled={saving} size="sm">
            <Save size={16} className="mr-2" />
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Project title..."
          className="w-full px-0 py-2 bg-transparent text-2xl font-bold border-none outline-none placeholder:text-muted-foreground/50"
        />
        <Input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="slug-url"
          className="border-none bg-transparent px-0 text-sm text-muted-foreground placeholder:text-muted-foreground/30"
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs text-muted-foreground font-medium">Description</label>
        <LexicalEditor
          key={`desc-${String(params.id)}`}
          initialContent={descriptionJson}
          onChange={handleDescriptionChange}
          placeholder="Short description..."
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs text-muted-foreground font-medium">Content</label>
        <LexicalEditor
          key={`content-${String(params.id)}`}
          initialContent={contentJson}
          onChange={handleContentChange}
          placeholder="Type / for commands..."
        />
      </div>
    </div>
  );
}
