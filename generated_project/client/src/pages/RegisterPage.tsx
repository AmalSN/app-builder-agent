import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";

import { useAuth } from "../auth/AuthContext";

export const RegisterFormSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type FieldErrors = Partial<Record<"email" | "password", string>>;

export function RegisterPage(): JSX.Element {
  const auth = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const parsed = RegisterFormSchema.safeParse({ email, password });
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
      await auth.registerWithPassword(parsed.data.email, parsed.data.password);
      navigate("/tasks", { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Registration failed";
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ maxWidth: 420, margin: "40px auto", padding: 16 }}>
      <h1>Register</h1>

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
            autoComplete="new-password"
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
          {submitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p style={{ marginTop: 12 }}>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}
