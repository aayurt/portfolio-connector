"use client";

import { useEffect, useState, useRef } from "react";
import { toast } from "sonner";
import { Upload, Trash2, Copy, FileImage } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Media } from "@/lib/types";

export default function MediaPage() {
  const [media, setMedia] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchMedia = async () => {
    const res = await fetch("/api/media");
    const data = await res.json();
    setMedia(data.docs || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/media", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      const uploaded = await res.json();
      toast.success("File uploaded");
      setMedia((prev) => [uploaded, ...prev]);
    } catch {
      toast.error("Failed to upload");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this file?")) return;
    try {
      const res = await fetch(`/api/media/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast.success("File deleted");
      setMedia((prev) => prev.filter((m) => m.id !== id));
    } catch {
      toast.error("Failed to delete");
    }
  };

  const copyUrl = (filename: string) => {
    const url = `/admin/media/${encodeURIComponent(filename)}`;
    navigator.clipboard.writeText(url);
    toast.success("URL copied to clipboard");
  };

  const getFileUrl = (item: Media) => {
    if (item.url) return item.url;
    if (item.filename) return `/admin/media/${encodeURIComponent(item.filename)}`;
    return "";
  };

  if (loading) {
    return (
      <div className="grid grid-cols-3 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Skeleton key={i} className="aspect-square rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Media Library</h1>
          <p className="text-sm text-muted-foreground">{media.length} files</p>
        </div>

        <Button disabled={uploading} onClick={() => fileRef.current?.click()}>
          <Upload size={16} className="mr-2" />
          {uploading ? "Uploading..." : "Upload"}
        </Button>
        <input
          ref={fileRef}
          type="file"
          className="hidden"
          onChange={handleUpload}
          accept="image/*,video/*,application/pdf"
        />
      </div>

      {media.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            No media files yet.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {media.map((item) => (
            <Card
              key={item.id}
              className="group overflow-hidden hover:border-primary/30 transition-colors"
            >
              <div className="aspect-square bg-muted flex items-center justify-center overflow-hidden">
                {item.mimeType?.startsWith("image/") ? (
                  <img
                    src={getFileUrl(item)}
                    alt={item.alt || ""}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FileImage size={32} className="text-muted-foreground" />
                )}
              </div>

              <CardContent className="p-2 flex items-center justify-between gap-1">
                <p className="text-xs truncate text-muted-foreground flex-1 min-w-0">
                  {item.filename || `Media ${item.id}`}
                </p>
                <div className="flex gap-0.5 shrink-0">
                  {item.filename && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => copyUrl(item.filename!)}
                    >
                      <Copy size={11} />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 hover:text-destructive"
                    onClick={() => handleDelete(item.id)}
                  >
                    <Trash2 size={11} />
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
