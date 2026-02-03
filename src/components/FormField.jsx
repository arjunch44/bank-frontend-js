import React from "react";

export function FormField({ label, hint, error, children }) {
  return (
    <div className="stack" style={{ gap: 6 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div style={{ fontWeight: 700 }}>{label}</div>
        {hint ? (
          <div className="muted" style={{ fontSize: 12 }}>
            {hint}
          </div>
        ) : null}
      </div>
      {children}
      {error ? <div className="error">{error}</div> : null}
    </div>
  );
}

