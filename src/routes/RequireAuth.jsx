import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/state/auth/useAuth";

export function RequireAuth({ children }) {
  const auth = useAuth();
  const location = useLocation();

  if (auth.status === "loading") return null;

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

