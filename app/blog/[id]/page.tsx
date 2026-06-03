"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { LexicalEditor } from "@/components/editor/LexicalEditor";
import { toast } from "sonner";
import { Save, ArrowLeft } from "lucide-react";
import type { Post } from "@/lib/types";

export default function BlogEditor() {
  const params = useParams();
  const router = useRouter();
  const { selectedTenant } = useAuthStore();
  const isNew = params.id === "new";
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [editorJson, setEditorJson] = useState<any>(null);
  const [post, setPost] = useState<Post | null>(null);

  useEffect(() => {
    if (isNew) return;
    const fetchPost = async () => {
      const params2 = selectedTenant ? `?tenant=${selectedTenant.slug}` : "";
      const res = await fetch(`/api/posts/${params.id}${params2}`);
      if (!res.ok) {
        toast.error("Post not found");
        router.push("/blog");
        return;
      }
      const data = await res.json();
      setPost(data);
      setTitle(data.title || "");
      setSlug(data.slug || "");
      setStatus(data.status || "draft");
      setEditorJson(data.content || null);
      setLoading(false);
    };
    fetchPost();
  }, [params.id, selectedTenant]);

  const handleChange = useCallback((_html: string, json: any) => {
    setEditorJson(json);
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
      content: editorJson,
      status,
    };

    const params2 = selectedTenant ? `?tenant=${selectedTenant.slug}` : "";

    try {
      if (isNew) {
        const res = await fetch(`/api/posts${params2}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error("Failed to create");
        const newPost = await res.json();
        toast.success("Post created");
        router.push(`/blog/${newPost.id}`);
      } else {
        const res = await fetch(`/api/posts/${params.id}${params2}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error("Failed to update");
        toast.success("Post saved");
      }
    } catch {
      toast.error("Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-48 rounded-lg bg-card border border-border animate-pulse" />
        <div className="h-12 rounded-xl bg-card border border-border animate-pulse" />
        <div className="h-96 rounded-xl bg-card border border-border animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.push("/blog")}
          className="flex items-center gap-2 text-sm text-text-muted hover:text-text transition-colors"
        >
          <ArrowLeft size={16} />
          Back to posts
        </button>

        <div className="flex items-center gap-3">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as "draft" | "published")}
            className="px-3 py-1.5 rounded-lg bg-input border border-border text-sm focus:outline-none focus:border-accent"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-accent text-white text-sm hover:bg-accent-hover transition-colors disabled:opacity-50"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Post title..."
          className="w-full px-0 py-2 bg-transparent text-2xl font-bold border-none outline-none placeholder:text-text-muted/50"
        />
        <input
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="slug-url"
          className="w-full px-0 py-1 bg-transparent text-sm text-text-muted border-none outline-none placeholder:text-text-muted/30"
        />
      </div>

      <LexicalEditor
        key={String(params.id)}
        initialContent={editorJson}
        onChange={handleChange}
        placeholder="Type / for commands..."
      />
    </div>
  );
}
