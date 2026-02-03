import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useBankApi } from "@/hooks/useBankApi";

export function DashboardPage() {
  const api = useBankApi();
  const health = useQuery({
    queryKey: ["health"],
    queryFn: () => api.health()
  });

  return (
    <div className="card stack">
      <div style={{ fontSize: 18, fontWeight: 800 }}>Dashboard</div>
      <div className="muted">Backend connectivity check.</div>

      {health.isLoading ? <div className="muted">Checking /health…</div> : null}
      {health.isError ? <div className="error">Health check failed.</div> : null}
      {health.data ? (
        <pre
          className="card"
          style={{ margin: 0, padding: 12, overflow: "auto", borderRadius: 12, background: "transparent" }}
        >
          {JSON.stringify(health.data, null, 2)}
        </pre>
      ) : null}
    </div>
  );
}

