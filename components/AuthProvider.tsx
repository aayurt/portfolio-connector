"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/store";
import { useRouter, usePathname } from "next/navigation";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user, setUser, setToken } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (user) return;

    fetch("/api/auth/me")
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Not authenticated");
      })
      .then((data) => {
        setUser(data.user);
        if (pathname === "/login") router.push("/");
      })
      .catch(() => {
        if (pathname !== "/login") router.push("/login");
      });
  }, []);

  return <>{children}</>;
}
