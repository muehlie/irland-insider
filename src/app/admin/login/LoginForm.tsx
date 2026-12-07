"use client";
import { useActionState } from "react";
import { login } from "../actions";
import { input, label, btnPrimary } from "@/components/admin/ui";

export function LoginForm({ disabled }: { disabled: boolean }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="mt-6 space-y-4">
      <div>
        <label htmlFor="pw" className={label}>Passwort</label>
        <input id="pw" name="password" type="password" autoComplete="current-password" required className={input} disabled={disabled} autoFocus />
      </div>
      {state?.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      <button className={`${btnPrimary} w-full justify-center`} disabled={pending || disabled}>{pending ? "Prüfe …" : "Anmelden"}</button>
    </form>
  );
}
