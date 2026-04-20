import React, { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";

import { useAuth } from "../auth/AuthContext";

const LoginFormSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

type FieldErrors = Partial<Record<"email" | "password", string>>;

export function LoginPage(): JSX.Element {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const fromPath = useMemo(() => {
    const state = location.state as { from?: string } | null;
    return state?.from;
  }, [location.state]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const parsed = LoginFormSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "email" || field === "password") {
          nextErrors[field] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      await auth.loginWithPassword(parsed.data.email, parsed.data.password);
      navigate(fromPath ?? "/tasks", { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed";
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ maxWidth: 420, margin: "40px auto", padding: 16 }}>
      <h1>Login</h1>

      {formError ? (
        <div
          role="alert"
          style={{
            background: "#fee",
            border: "1px solid #f99",
            padding: 12,
            marginBottom: 12,
          }}
        >
          {formError}
        </div>
      ) : null}

      <form onSubmit={onSubmit} noValidate>
        <div style={{ marginBottom: 12 }}>
          <label htmlFor="email" style={{ display: "block", marginBottom: 4 }}>
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            disabled={submitting}
            style={{ width: "100%" }}
          />
          {fieldErrors.email ? (
            <div role="alert" style={{ color: "#b00", marginTop: 4 }}>
              {fieldErrors.email}
            </div>
          ) : null}
        </div>

        <div style={{ marginBottom: 12 }}>
          <label
            htmlFor="password"
            style={{ display: "block", marginBottom: 4 }}
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            disabled={submitting}
            style={{ width: "100%" }}
          />
          {fieldErrors.password ? (
            <div role="alert" style={{ color: "#b00", marginTop: 4 }}>
              {fieldErrors.password}
            </div>
          ) : null}
        </div>

        <button type="submit" disabled={submitting} style={{ width: "100%" }}>
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p style={{ marginTop: 12 }}>
        Don&apos;t have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}
