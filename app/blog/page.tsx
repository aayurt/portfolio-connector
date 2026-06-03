"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, ExternalLink } from "lucide-react";
import type { Post } from "@/lib/types";

export default function BlogList() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const { selectedTenant } = useAuthStore();
  const router = useRouter();

  const fetchPosts = async () => {
    const params = selectedTenant ? `?tenant=${selectedTenant.slug}` : "";
    const res = await fetch(`/api/posts${params}`);
    const data = await res.json();
    setPosts(data.docs || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();
  }, [selectedTenant]);

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this post?")) return;
    const params = selectedTenant ? `?tenant=${selectedTenant.slug}` : "";
    const res = await fetch(`/api/posts/${id}${params}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Post deleted");
      fetchPosts();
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
          <h1 className="text-lg font-semibold">Blog Posts</h1>
          <p className="text-sm text-text-muted">{posts.length} posts</p>
        </div>
        <button
          onClick={() => router.push("/blog/new")}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white text-sm hover:bg-accent-hover transition-colors"
        >
          <Plus size={16} />
          New Post
        </button>
      </div>

      {posts.length === 0 ? (
        <div className="p-8 text-center text-text-muted text-sm rounded-xl bg-card border border-border">
          No posts yet. Create your first one.
        </div>
      ) : (
        <div className="space-y-2">
          {posts.map((post) => (
            <div
              key={post.id}
              className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border hover:border-accent/30 transition-colors group"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm truncate">{post.title}</span>
                  {post.status === "draft" && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-yellow-500/10 text-yellow-400 shrink-0">
                      Draft
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-text-muted">/{post.slug}</span>
                  {post.publishedAt && (
                    <span className="text-xs text-text-muted">
                      {new Date(post.publishedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => router.push(`/blog/${post.id}`)}
                  className="p-2 rounded-lg hover:bg-input text-text-muted hover:text-text transition-colors"
                  title="Edit"
                >
                  <Pencil size={15} />
                </button>
                <button
                  onClick={() => handleDelete(post.id)}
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
