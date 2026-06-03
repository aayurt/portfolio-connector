"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/lib/store";
import { toast } from "sonner";
import { Plus, Check } from "lucide-react";
import type { Tenant } from "@/lib/types";

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const { selectedTenant, setSelectedTenant } = useAuthStore();
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");

  const fetchTenants = async () => {
    const res = await fetch("/api/tenants");
    const data = await res.json();
    setTenants(data.docs || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const handleCreate = async () => {
    if (!newName.trim() || !newSlug.trim()) {
      toast.error("Name and slug are required");
      return;
    }
    try {
      const res = await fetch("/api/tenants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName.trim(), slug: newSlug.trim() }),
      });
      if (!res.ok) throw new Error("Failed to create");
      toast.success("Tenant created");
      setShowNew(false);
      setNewName("");
      setNewSlug("");
      fetchTenants();
    } catch {
      toast.error("Failed to create tenant");
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div key={i} className="h-16 rounded-xl bg-card border border-border animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Tenants</h1>
          <p className="text-sm text-text-muted">{tenants.length} tenants</p>
        </div>
        <button
          onClick={() => setShowNew(!showNew)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white text-sm hover:bg-accent-hover transition-colors"
        >
          <Plus size={16} />
          New Tenant
        </button>
      </div>

      {showNew && (
        <div className="p-4 rounded-xl bg-card border border-border space-y-3">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Tenant name"
            className="w-full px-3 py-2 rounded-lg bg-input border border-border text-sm focus:outline-none focus:border-accent"
          />
          <input
            type="text"
            value={newSlug}
            onChange={(e) => setNewSlug(e.target.value)}
            placeholder="tenant-slug"
            className="w-full px-3 py-2 rounded-lg bg-input border border-border text-sm focus:outline-none focus:border-accent"
          />
          <button
            onClick={handleCreate}
            className="px-4 py-2 rounded-lg bg-accent text-white text-sm hover:bg-accent-hover transition-colors"
          >
            Create
          </button>
        </div>
      )}

      <div className="space-y-2">
        {tenants.map((tenant) => (
          <button
            key={tenant.id}
            onClick={() => setSelectedTenant(tenant)}
            className="w-full flex items-center gap-4 p-4 rounded-xl bg-card border border-border hover:border-accent/30 transition-colors text-left"
          >
            <div className="flex-1">
              <div className="font-medium text-sm">{tenant.name}</div>
              <div className="text-xs text-text-muted mt-0.5">/{tenant.slug}</div>
            </div>
            {selectedTenant?.id === tenant.id && (
              <Check size={16} className="text-accent shrink-0" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
