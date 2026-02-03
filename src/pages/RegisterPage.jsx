import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { FormField } from "@/components/FormField";
import { useAuth } from "@/state/auth/useAuth";

const RegisterSchema = z.object({
  full_name: z.string().min(2, "Enter your name"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters")
});

export function RegisterPage() {
  const auth = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const canSubmit = useMemo(
    () => form.full_name && form.email && form.password && !submitting,
    [form, submitting]
  );

  async function onSubmit(e) {
    e.preventDefault();
    setFieldErrors({});
    const parsed = RegisterSchema.safeParse(form);
    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      return;
    }
    setSubmitting(true);
    try {
      await auth.register(parsed.data);
      navigate("/login", { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 520 }}>
      <div className="card stack">
        <div>
          <div style={{ fontSize: 22, fontWeight: 800 }}>Create account</div>
          <div className="muted">Register to access your accounts.</div>
        </div>

        {auth.error ? <div className="error">{auth.error}</div> : null}

        <form className="stack" onSubmit={onSubmit}>
          <FormField label="Full name" error={fieldErrors.full_name?.[0]}>
            <input
              className="input"
              name="full_name"
              type="text"
              autoComplete="name"
              value={form.full_name}
              onChange={(e) => setForm((s) => ({ ...s, full_name: e.target.value }))}
              required
            />
          </FormField>

          <FormField label="Email" error={fieldErrors.email?.[0]}>
            <input
              className="input"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="username"
              value={form.email}
              onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
              required
            />
          </FormField>

          <FormField label="Password" error={fieldErrors.password?.[0]} hint="Minimum 8 characters.">
            <input
              className="input"
              name="password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
              required
            />
          </FormField>

          <button className="btn btnPrimary" disabled={!canSubmit} type="submit">
            {submitting ? "Creating..." : "Create account"}
          </button>
        </form>

        <div className="muted" style={{ fontSize: 13 }}>
          Already registered? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}

