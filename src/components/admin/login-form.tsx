"use client";

import { useActionState } from "react";
import { login, type FormState } from "@/app/(admin)/aikerrim/actions";
import { ui } from "@/components/admin/ui";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm font-normal text-navy">Пароль</span>
        <input
          type="password"
          name="password"
          required
          autoFocus
          autoComplete="current-password"
          aria-invalid={!!state.error}
          className={`${ui.input} !h-11`}
        />
      </label>
      {state.error && (
        <p role="alert" className="text-sm font-normal text-sale">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${ui.primary} !h-11 w-full`}>
        {pending ? "Входим…" : "Войти"}
      </button>
    </form>
  );
}
