import { useEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";

export function RequireAuth({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  const [, navigate] = useLocation();
  useEffect(() => {
    if (!token) navigate("/register");
  }, [token, navigate]);
  if (!token) return null;
  return <>{children}</>;
}
