import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { z } from "zod";
import { FormField } from "@/components/FormField";
import { useBankApi } from "@/hooks/useBankApi";
import { normalizeApiError } from "@/api/normalizeApiError";

const CreateAccountSchema = z.object({
  account_type: z.string().min(2, "Account type is required"),
  currency: z.string().min(3).max(3)
});

export function AccountsPage() {
  const api = useBankApi();
  const qc = useQueryClient();
  const accounts = useQuery({
    queryKey: ["accounts"],
    queryFn: () => api.listAccounts()
  });

  const [form, setForm] = useState({ account_type: "checking", currency: "USD" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);

  const createAccount = useMutation({
    mutationFn: (payload) => api.createAccount(payload),
    onSuccess: async () => {
      setFormError(null);
      await qc.invalidateQueries({ queryKey: ["accounts"] });
    },
    onError: (e) => setFormError(normalizeApiError(e).message)
  });

  const canSubmit = useMemo(() => !createAccount.isPending, [createAccount.isPending]);

  function onSubmit(e) {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);
    const parsed = CreateAccountSchema.safeParse(form);
    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      return;
    }
    createAccount.mutate(parsed.data);
  }

  return (
    <div className="stack">
      <div className="card stack">
        <div style={{ fontSize: 18, fontWeight: 800 }}>Accounts</div>
        <div className="muted">View and create bank accounts.</div>

        {accounts.isLoading ? <div className="muted">Loading…</div> : null}
        {accounts.isError ? <div className="error">Failed to load accounts.</div> : null}

        {accounts.data?.length ? (
          <div className="stack">
            {accounts.data.map((a) => (
              <Link key={String(a.id)} to={`/accounts/${encodeURIComponent(a.id)}`} className="card">
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <div style={{ fontWeight: 800 }}>
                    {a.account_type ?? "account"}{" "}
                    <span className="muted" style={{ fontWeight: 400 }}>
                      #{a.account_number ?? a.id}
                    </span>
                  </div>
                  <div style={{ fontVariantNumeric: "tabular-nums" }}>
                    {typeof a.balance === "number" ? a.balance.toFixed(2) : "—"} {a.currency ?? ""}
                  </div>
                </div>
                <div className="muted" style={{ fontSize: 12 }}>
                  Status: {a.status ?? "unknown"}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="muted">No accounts yet.</div>
        )}
      </div>

      <div className="card stack">
        <div style={{ fontSize: 16, fontWeight: 800 }}>Create account</div>
        {formError ? <div className="error">{formError}</div> : null}

        <form className="stack" onSubmit={onSubmit}>
          <FormField label="Account type" error={fieldErrors.account_type?.[0]}>
            <select
              className="input"
              value={form.account_type}
              onChange={(e) => setForm((s) => ({ ...s, account_type: e.target.value }))}
            >
              <option value="checking">Checking</option>
              <option value="savings">Savings</option>
            </select>
          </FormField>

          <FormField label="Currency" error={fieldErrors.currency?.[0]} hint="3-letter ISO code.">
            <input
              className="input"
              value={form.currency}
              onChange={(e) => setForm((s) => ({ ...s, currency: e.target.value.toUpperCase() }))}
              maxLength={3}
              inputMode="text"
              autoComplete="off"
              spellCheck={false}
            />
          </FormField>

          <button className="btn btnPrimary" disabled={!canSubmit} type="submit">
            {createAccount.isPending ? "Creating…" : "Create"}
          </button>
        </form>
      </div>
    </div>
  );
}

