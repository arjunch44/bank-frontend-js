import React from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "@/state/auth/useAuth";

function TopNav() {
  const auth = useAuth();

  return (
    <div className="card" style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
      <div className="row" style={{ gap: 14 }}>
        <Link to="/" className="row" style={{ gap: 10 }}>
          <span style={{ fontWeight: 800 }}>Bank Portal</span>
          <span className="muted" style={{ fontSize: 12 }}>
            MVP
          </span>
        </Link>
        <NavLink to="/" end className="muted">
          Dashboard
        </NavLink>
        <NavLink to="/accounts" className="muted">
          Accounts
        </NavLink>
        <NavLink to="/transactions/new" className="muted">
          New transaction
        </NavLink>
      </div>

      <div className="row">
        <label className="muted" style={{ fontSize: 12 }}>
          Persist session
          <input
            style={{ marginLeft: 8 }}
            type="checkbox"
            checked={auth.persistSession}
            onChange={(e) => auth.setPersistSession(e.target.checked)}
            aria-label="Persist session in sessionStorage (not recommended for production)"
          />
        </label>
        <button className="btn" onClick={auth.logout}>
          Logout
        </button>
      </div>
    </div>
  );
}

export function AppLayout() {
  return (
    <div className="container stack">
      <TopNav />
      <Outlet />
      <div className="muted" style={{ fontSize: 12, paddingBottom: 24 }}>
        PCI note: do not enter card numbers / CVV / PIN here (not supported).
      </div>
    </div>
  );
}

