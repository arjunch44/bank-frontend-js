import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { useBankApi } from "@/hooks/useBankApi";

export function AccountDetailsPage() {
  const { accountId } = useParams();
  const api = useBankApi();

  const account = useQuery({
    queryKey: ["account", accountId],
    queryFn: () => api.getAccount(accountId),
    enabled: Boolean(accountId)
  });

  const txns = useQuery({
    queryKey: ["transactions", "account", accountId],
    queryFn: () => api.listTransactionsForAccount(accountId),
    enabled: Boolean(accountId)
  });

  return (
    <div className="stack">
      <div className="card stack">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800 }}>Account details</div>
            <div className="muted" style={{ fontSize: 12 }}>
              ID: {accountId}
            </div>
          </div>
          <Link className="btn" to="/accounts">
            Back
          </Link>
        </div>

        {account.isLoading ? <div className="muted">Loading…</div> : null}
        {account.isError ? <div className="error">Failed to load account.</div> : null}
        {account.data ? (
          <div className="card stack" style={{ background: "transparent" }}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div style={{ fontWeight: 800 }}>{account.data.account_type ?? "account"}</div>
              <div style={{ fontVariantNumeric: "tabular-nums" }}>
                {typeof account.data.balance === "number" ? account.data.balance.toFixed(2) : "—"}{" "}
                {account.data.currency ?? ""}
              </div>
            </div>
            <div className="muted" style={{ fontSize: 12 }}>
              Status: {account.data.status ?? "unknown"} • Number: {account.data.account_number ?? "—"}
            </div>
          </div>
        ) : null}
      </div>

      <div className="card stack">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800 }}>Transactions</div>
            <div className="muted" style={{ fontSize: 12 }}>
              For this account
            </div>
          </div>
          <Link className="btn btnPrimary" to="/transactions/new">
            New transaction
          </Link>
        </div>

        {txns.isLoading ? <div className="muted">Loading…</div> : null}
        {txns.isError ? <div className="error">Failed to load transactions.</div> : null}

        {txns.data?.length ? (
          <div className="stack">
            {txns.data.map((t) => (
              <div key={String(t.id)} className="card" style={{ background: "transparent" }}>
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <div style={{ fontWeight: 800 }}>{t.type ?? "transaction"}</div>
                  <div style={{ fontVariantNumeric: "tabular-nums" }}>
                    {typeof t.amount === "number" ? t.amount.toFixed(2) : "—"} {t.currency ?? ""}
                  </div>
                </div>
                <div className="muted" style={{ fontSize: 12 }}>
                  Status: {t.status ?? "unknown"} • Created: {t.created_at ?? "—"}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="muted">No transactions yet.</div>
        )}
      </div>
    </div>
  );
}

