"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/lib/store";
import { FileText, Briefcase, Image, Building2 } from "lucide-react";

export default function Dashboard() {
  const { user, selectedTenant } = useAuthStore();
  const [stats, setStats] = useState({ posts: 0, projects: 0, media: 0, tenants: 0 });

  useEffect(() => {
    async function fetchStats() {
      const tenantParam = selectedTenant ? `?tenant=${selectedTenant.slug}` : "";

      const [postsRes, projectsRes, mediaRes, tenantsRes] = await Promise.all([
        fetch(`/api/posts${tenantParam}`),
        fetch(`/api/projects${tenantParam}`),
        fetch("/api/media"),
        fetch("/api/tenants"),
      ]);

      const posts = await postsRes.json();
      const projects = await projectsRes.json();
      const media = await mediaRes.json();
      const tenants = await tenantsRes.json();

      setStats({
        posts: posts.docs?.length || 0,
        projects: projects.docs?.length || 0,
        media: media.docs?.length || 0,
        tenants: tenants.docs?.length || 0,
      });
    }
    fetchStats();
  }, [selectedTenant]);

  const cards = [
    { label: "Blog Posts", value: stats.posts, icon: FileText, href: "/blog" },
    { label: "Projects", value: stats.projects, icon: Briefcase, href: "/project" },
    { label: "Media Files", value: stats.media, icon: Image, href: "/media" },
    { label: "Tenants", value: stats.tenants, icon: Building2, href: "/tenants" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold">Dashboard</h1>
        <p className="text-sm text-text-muted mt-1">
          Welcome back{user?.name ? `, ${user.name}` : ""}
          {selectedTenant ? ` · ${selectedTenant.name}` : ""}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <a
            key={card.label}
            href={card.href}
            className="p-4 rounded-xl bg-card border border-border hover:border-accent/50 transition-colors"
          >
            <card.icon size={20} className="text-accent mb-3" />
            <div className="text-2xl font-semibold">{card.value}</div>
            <div className="text-xs text-text-muted mt-1">{card.label}</div>
          </a>
        ))}
      </div>

      <div className="p-4 rounded-xl bg-card border border-border">
        <h2 className="text-sm font-medium mb-2">Quick Actions</h2>
        <div className="flex gap-3">
          <a
            href="/blog/new"
            className="px-4 py-2 rounded-lg bg-accent text-white text-sm hover:bg-accent-hover transition-colors"
          >
            New Blog Post
          </a>
          <a
            href="/project/new"
            className="px-4 py-2 rounded-lg bg-accent text-white text-sm hover:bg-accent-hover transition-colors"
          >
            New Project
          </a>
        </div>
      </div>
    </div>
  );
}
