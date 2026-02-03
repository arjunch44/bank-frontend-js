import React, { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { FormField } from "@/components/FormField";
import { useBankApi } from "@/hooks/useBankApi";
import { normalizeApiError } from "@/api/normalizeApiError";

const TxnSchema = z.object({
  type: z.enum(["deposit", "withdrawal", "transfer"]),
  amount: z.number().positive("Amount must be > 0"),
  currency: z.string().min(3).max(3),
  from_account_id: z.union([z.string(), z.number()]).optional(),
  to_account_id: z.union([z.string(), z.number()]).optional()
});

export function NewTransactionPage() {
  const api = useBankApi();
  const navigate = useNavigate();
  const accounts = useQuery({
    queryKey: ["accounts"],
    queryFn: () => api.listAccounts()
  });

  const [form, setForm] = useState({
    type: "transfer",
    amount: "",
    currency: "USD",
    from_account_id: "",
    to_account_id: ""
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);

  const mutation = useMutation({
    mutationFn: (payload) => api.createTransaction(payload),
    onSuccess: () => {
      setFormError(null);
      navigate("/accounts", { replace: true });
    },
    onError: (e) => setFormError(normalizeApiError(e).message)
  });

  const canSubmit = useMemo(() => !mutation.isPending, [mutation.isPending]);
  const accountOptions = accounts.data ?? [];

  function onSubmit(e) {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);

    const numericAmount = Number(form.amount);
    const payload = {
      type: form.type,
      amount: numericAmount,
      currency: form.currency.toUpperCase(),
      from_account_id: form.from_account_id || undefined,
      to_account_id: form.to_account_id || undefined
    };

    // Light client-side guardrails (backend must enforce true rules).
    if (payload.type === "deposit") {
      delete payload.from_account_id;
    }
    if (payload.type === "withdrawal") {
      delete payload.to_account_id;
    }
    if (payload.type === "transfer") {
      if (!payload.from_account_id) payload.from_account_id = "";
      if (!payload.to_account_id) payload.to_account_id = "";
    }

    const parsed = TxnSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      return;
    }

    if (parsed.data.type === "transfer" && parsed.data.from_account_id === parsed.data.to_account_id) {
      setFormError("From and To accounts must be different.");
      return;
    }

    mutation.mutate(parsed.data);
  }

  return (
    <div className="card stack">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 800 }}>New transaction</div>
          <div className="muted" style={{ fontSize: 12 }}>
            Deposit, withdrawal, or transfer.
          </div>
        </div>
        <Link className="btn" to="/accounts">
          Back
        </Link>
      </div>

      {formError ? <div className="error">{formError}</div> : null}

      <form className="stack" onSubmit={onSubmit}>
        <FormField label="Type" error={fieldErrors.type?.[0]}>
          <select
            className="input"
            value={form.type}
            onChange={(e) => setForm((s) => ({ ...s, type: e.target.value }))}
          >
            <option value="deposit">Deposit</option>
            <option value="withdrawal">Withdrawal</option>
            <option value="transfer">Transfer</option>
          </select>
        </FormField>

        <FormField label="Amount" error={fieldErrors.amount?.[0]}>
          <input
            className="input"
            value={form.amount}
            onChange={(e) => setForm((s) => ({ ...s, amount: e.target.value }))}
            inputMode="decimal"
            autoComplete="off"
            placeholder="100.00"
          />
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

        {form.type !== "deposit" ? (
          <FormField label="From account" error={fieldErrors.from_account_id?.[0]}>
            <select
              className="input"
              value={form.from_account_id}
              onChange={(e) => setForm((s) => ({ ...s, from_account_id: e.target.value }))}
              disabled={accounts.isLoading || !accountOptions.length}
            >
              <option value="">Select…</option>
              {accountOptions.map((a) => (
                <option key={String(a.id)} value={String(a.id)}>
                  {a.account_type ?? "account"} #{a.account_number ?? a.id}
                </option>
              ))}
            </select>
          </FormField>
        ) : null}

        {form.type !== "withdrawal" ? (
          <FormField label="To account" error={fieldErrors.to_account_id?.[0]}>
            <select
              className="input"
              value={form.to_account_id}
              onChange={(e) => setForm((s) => ({ ...s, to_account_id: e.target.value }))}
              disabled={accounts.isLoading || !accountOptions.length}
            >
              <option value="">Select…</option>
              {accountOptions.map((a) => (
                <option key={String(a.id)} value={String(a.id)}>
                  {a.account_type ?? "account"} #{a.account_number ?? a.id}
                </option>
              ))}
            </select>
          </FormField>
        ) : null}

        <button className="btn btnPrimary" disabled={!canSubmit} type="submit">
          {mutation.isPending ? "Submitting…" : "Submit transaction"}
        </button>
      </form>
    </div>
  );
}

