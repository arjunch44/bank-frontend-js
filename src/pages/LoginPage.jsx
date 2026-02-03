import React, { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import { FormField } from "@/components/FormField";
import { useAuth } from "@/state/auth/useAuth";

const LoginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters")
});

export function LoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname ?? "/";

  const [form, setForm] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = useMemo(() => form.email && form.password && !submitting, [form, submitting]);

  async function onSubmit(e) {
    e.preventDefault();
    setFieldErrors({});
    const parsed = LoginSchema.safeParse(form);
    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      return;
    }
    setSubmitting(true);
    try {
      await auth.login(parsed.data);
      navigate(from, { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 520 }}>
      <div className="card stack">
        <div>
          <div style={{ fontSize: 22, fontWeight: 800 }}>Sign in</div>
          <div className="muted">Use your bank portal credentials.</div>
        </div>

        {auth.error ? <div className="error">{auth.error}</div> : null}

        <form className="stack" onSubmit={onSubmit}>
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

          <FormField label="Password" error={fieldErrors.password?.[0]} hint="Never share your password.">
            <input
              className="input"
              name="password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
              required
            />
          </FormField>

          <button className="btn btnPrimary" disabled={!canSubmit} type="submit">
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="muted" style={{ fontSize: 13 }}>
          No account? <Link to="/register">Create one</Link>
        </div>
      </div>
    </div>
  );
}

