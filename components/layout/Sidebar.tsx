"use client";

import { useAuthStore } from "@/lib/store";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Image,
  Building2,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/blog", label: "Blog Posts", icon: FileText },
  { href: "/project", label: "Projects", icon: Briefcase },
  { href: "/media", label: "Media", icon: Image },
  { href: "/tenants", label: "Tenants", icon: Building2 },
];

export function Sidebar() {
  const pathname = usePathname();
  const { selectedTenant, setUser, setToken } = useAuthStore();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setToken(null);
    router.push("/login");
  };

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-3 left-3 z-50 p-2 rounded-lg bg-sidebar border border-border lg:hidden"
      >
        <Menu size={20} />
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-60 bg-sidebar border-r border-border flex flex-col transition-transform duration-200",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0"
        )}
      >
        <div className="flex items-center justify-between px-4 h-14 border-b border-border">
          <span className="font-semibold text-sm">Admin Connector</span>
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1 rounded lg:hidden hover:bg-input"
          >
            <X size={16} />
          </button>
        </div>

        {selectedTenant && (
          <div className="px-4 py-2 border-b border-border text-xs text-text-muted">
            Tenant: <span className="text-text font-medium">{selectedTenant.name}</span>
          </div>
        )}

        <nav className="flex-1 p-2 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileOpen(false);
                  router.push(item.href);
                }}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                  isActive
                    ? "bg-accent/10 text-accent"
                    : "text-text-muted hover:bg-input hover:text-text"
                )}
              >
                <item.icon size={18} />
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="p-2 border-t border-border">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-muted hover:bg-input hover:text-text w-full transition-colors"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
