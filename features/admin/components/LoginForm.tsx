"use client";

import { useActionState } from "react";
import { FiLogIn } from "react-icons/fi";

import type { Locale } from "@/lib/i18n";

import { loginAction, type LoginState } from "../actions";
import { adminMessages } from "../lib/messages";

const INITIAL_STATE: LoginState = { error: "" };

interface LoginFormProps {
  locale: Locale;
  configured: boolean;
  missing: string[];
  forbidden: boolean;
}

export default function LoginForm({
  locale,
  configured,
  missing,
  forbidden,
}: LoginFormProps) {
  const [state, action, pending] = useActionState(
    loginAction,
    INITIAL_STATE,
  );
  const copy = adminMessages[locale];

  return (
    <form action={action} className="admin-login-form">
      {forbidden ? (
        <p className="admin-alert admin-alert-warning" role="alert">
          {copy["login.forbidden"]}
        </p>
      ) : null}

      {!configured ? (
        <div className="admin-alert admin-alert-warning">
          <p>{copy["login.notConfigured"]}</p>
          <p className="admin-alert-hint">
            {copy["login.missingVars"]}
          </p>
          <ul className="admin-missing-list">
            {missing.map((item) => (
              <li key={item}>
                <code>{item}</code>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {state.error ? (
        <p className="admin-alert admin-alert-error" role="alert">
          {state.error}
        </p>
      ) : null}

      <div className="admin-field">
        <label htmlFor="admin-email">{copy["login.email"]}</label>
        <input
          id="admin-email"
          className="input"
          type="email"
          name="email"
          dir="ltr"
          autoComplete="username"
          inputMode="email"
          required
          disabled={!configured}
        />
      </div>

      <div className="admin-field">
        <label htmlFor="admin-password">{copy["login.password"]}</label>
        <input
          id="admin-password"
          className="input"
          type="password"
          name="password"
          dir="ltr"
          autoComplete="current-password"
          required
          disabled={!configured}
        />
      </div>

      <button
        type="submit"
        className="btn btn-primary admin-login-submit"
        disabled={!configured || pending}
        aria-busy={pending}
      >
        <FiLogIn aria-hidden="true" />
        {pending
          ? copy["login.submitting"]
          : copy["login.submit"]}
      </button>

      <p className="admin-login-note">{copy["login.note"]}</p>
    </form>
  );
}
