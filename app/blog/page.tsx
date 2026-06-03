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
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Blog Posts</h1>
          <p className="text-sm text-muted-foreground">{posts.length} posts</p>
        </div>
        <Button onClick={() => router.push("/blog/new")}>
          <Plus size={16} className="mr-2" />
          New Post
        </Button>
      </div>

      {posts.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            No posts yet. Create your first one.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {posts.map((post) => (
            <Card
              key={post.id}
              className="group hover:border-primary/30 transition-colors"
            >
              <CardContent className="p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm truncate">{post.title}</span>
                    {post.status === "draft" && (
                      <Badge variant="secondary" className="shrink-0 text-[10px] px-1.5 py-0">
                        Draft
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-muted-foreground">/{post.slug}</span>
                    {post.publishedAt && (
                      <span className="text-xs text-muted-foreground">
                        {new Date(post.publishedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => router.push(`/blog/${post.id}`)}
                  >
                    <Pencil size={14} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 hover:text-destructive"
                    onClick={() => handleDelete(post.id)}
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
