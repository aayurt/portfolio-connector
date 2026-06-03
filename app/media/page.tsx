"use client";

import { useEffect, useState, useRef } from "react";
import { useAuthStore } from "@/lib/store";
import { toast } from "sonner";
import { Upload, Trash2, Copy, FileImage } from "lucide-react";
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
          <div key={i} className="aspect-square rounded-xl bg-card border border-border animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Media Library</h1>
          <p className="text-sm text-text-muted">{media.length} files</p>
        </div>

        <label className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white text-sm hover:bg-accent-hover transition-colors cursor-pointer">
          <Upload size={16} />
          {uploading ? "Uploading..." : "Upload"}
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            onChange={handleUpload}
            accept="image/*,video/*,application/pdf"
          />
        </label>
      </div>

      {media.length === 0 ? (
        <div className="p-8 text-center text-text-muted text-sm rounded-xl bg-card border border-border">
          No media files yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {media.map((item) => (
            <div
              key={item.id}
              className="group relative rounded-xl bg-card border border-border overflow-hidden hover:border-accent/30 transition-colors"
            >
              <div className="aspect-square bg-input flex items-center justify-center overflow-hidden">
                {item.mimeType?.startsWith("image/") ? (
                  <img
                    src={getFileUrl(item)}
                    alt={item.alt || ""}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FileImage size={32} className="text-text-muted" />
                )}
              </div>

              <div className="p-2">
                <p className="text-xs truncate text-text-muted">
                  {item.filename || `Media ${item.id}`}
                </p>
              </div>

              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {item.filename && (
                  <button
                    onClick={() => copyUrl(item.filename!)}
                    className="p-1.5 rounded-lg bg-sidebar/90 border border-border text-text-muted hover:text-text transition-colors"
                    title="Copy URL"
                  >
                    <Copy size={12} />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-1.5 rounded-lg bg-sidebar/90 border border-border text-text-muted hover:text-red-400 transition-colors"
                  title="Delete"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
