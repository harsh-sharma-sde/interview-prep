"use client";
import { useActionState } from "react";
import { authenticate } from "@/lib/actions";

export default function Login() {
  const [error, action, pending] = useActionState(authenticate, "");
  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">Your next step starts here</p>
        <form action={action} className="auth-form">
          <h1>Welcome to Prepwise</h1>
          <p className="auth-subtitle">Sign in to continue practicing, or create an account to get started.</p>
          <label className="form-field">
            Email address
            <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required className="form-control" />
          </label>
          <label className="form-field">
            Password
            <input name="password" type="password" autoComplete="current-password" placeholder="At least 8 characters" minLength={8} required className="form-control" />
          </label>
          {error && <p role="alert" className="error-message">{error}</p>}
          <div className="auth-actions">
            <button type="submit" disabled={pending} name="mode" value="login" className="button button-primary">
              {pending ? "Please wait…" : "Sign in"}
            </button>
            <button type="submit" disabled={pending} name="mode" value="register" className="auth-register">
              Create account
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
