import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin, loginMode, DEV_PASSWORD } from "@/lib/admin-session";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Anmeldung", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  const mode = loginMode();
  return (
    <main className="grid min-h-dvh place-items-center bg-moss-950 px-5">
      <div className="w-full max-w-sm rounded-3xl bg-cream p-8 shadow-2xl">
        <p className="font-serif text-2xl text-moss-950">
          irland<span className="italic text-gold">insider</span> <span className="text-base text-stone-soft">Admin</span>
        </p>
        <p className="mt-2 text-sm text-stone-soft">Bitte melde dich an, um Inhalte zu bearbeiten.</p>
        {mode === "disabled" && (
          <p className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-800">Anmeldung deaktiviert: ADMIN_PASSWORD_HASH ist nicht gesetzt.</p>
        )}
        {mode === "dev" && (
          <p className="mt-6 rounded-lg bg-gold/15 p-3 text-xs text-moss-900">
            Entwicklungsmodus – Passwort: <code className="font-mono">{DEV_PASSWORD}</code>. Für den Livebetrieb ADMIN_PASSWORD_HASH setzen.
          </p>
        )}
        <LoginForm disabled={mode === "disabled"} />
      </div>
    </main>
  );
}
