"use client";

import { useAuthStore } from "@/lib/store";
import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Image,
  Building2,
  LogOut,
  Menu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";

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

  const NavLink = ({
    href,
    icon: Icon,
    label,
  }: {
    href: string
    icon: React.ComponentType<{ size?: number }>
    label: string
  }) => {
    const isActive = pathname === href || pathname.startsWith(href + "/");
    return (
      <Link
        href={href}
        onClick={() => setMobileOpen(false)}
        className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
          isActive
            ? "bg-secondary text-secondary-foreground"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        <Icon size={18} />
        {label}
      </Link>
    );
  };

  const NavContent = () => (
    <>
      <div className="flex h-14 items-center px-4 border-b border-border">
        <span className="font-semibold text-sm">Admin Connector</span>
      </div>

      {selectedTenant && (
        <div className="px-4 py-2 border-b border-border">
          <span className="text-xs text-muted-foreground">
            Tenant:{" "}
            <span className="text-foreground font-medium">{selectedTenant.name}</span>
          </span>
        </div>
      )}

      <nav className="flex-1 p-2 space-y-1">
        {navItems.map((item) => (
          <NavLink key={item.href} {...item} />
        ))}
      </nav>

      <Separator />

      <div className="p-2">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-sm h-10 text-muted-foreground"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Logout
        </Button>
      </div>
    </>
  );

  return (
    <>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger className="fixed top-3 left-3 z-40 lg:hidden">
          <Button variant="outline" size="icon" className="h-9 w-9">
            <Menu size={18} />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-60 p-0 bg-sidebar border-r border-border">
          <NavContent />
        </SheetContent>
      </Sheet>

      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-60 lg:flex-col bg-sidebar border-r border-border">
        <NavContent />
      </aside>
    </>
  );
}
