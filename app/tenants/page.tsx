"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/lib/store";
import { toast } from "sonner";
import { Plus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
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
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Tenants</h1>
          <p className="text-sm text-muted-foreground">{tenants.length} tenants</p>
        </div>
        <Button onClick={() => setShowNew(!showNew)}>
          <Plus size={16} className="mr-2" />
          New Tenant
        </Button>
      </div>

      {showNew && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="space-y-1">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Tenant name"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="slug">Slug</Label>
              <Input
                id="slug"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                placeholder="tenant-slug"
              />
            </div>
            <Button onClick={handleCreate}>Create</Button>
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        {tenants.map((tenant) => (
          <Card
            key={tenant.id}
            className={`cursor-pointer transition-colors hover:border-primary/30 ${
              selectedTenant?.id === tenant.id ? "border-primary" : ""
            }`}
            onClick={() => setSelectedTenant(tenant)}
          >
            <CardContent className="p-4 flex items-center gap-4">
              <div className="flex-1">
                <div className="font-medium text-sm">{tenant.name}</div>
                <div className="text-xs text-muted-foreground mt-0.5">/{tenant.slug}</div>
              </div>
              {selectedTenant?.id === tenant.id && (
                <Check size={16} className="text-primary shrink-0" />
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
