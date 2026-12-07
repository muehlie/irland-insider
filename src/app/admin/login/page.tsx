import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin, loginMode, DEV_PASSWORD } from "@/lib/admin-session";
import { LoginForm } from "./LoginForm";
import { Wordmark } from "@/components/Header";

export const metadata: Metadata = { title: "Anmeldung", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  const mode = loginMode();
  return (
    <main className="contours grid min-h-dvh place-items-center bg-atlantic-deep px-5">
      <div className="w-full max-w-sm rounded-xl bg-mist p-8 shadow-[0_30px_80px_-20px_rgba(0,0,0,.6)]">
        <p className="text-[1.6rem] text-ink"><Wordmark /></p>
        <p lang="ga" className="ga mt-4 text-atlantic-light">Fáilte ar ais – willkommen zurück</p>
        <p className="mt-1 text-[0.9375rem] text-ink-soft">Bitte melde dich an, um Inhalte zu bearbeiten.</p>
        {mode === "disabled" && (
          <p className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-800">Anmeldung deaktiviert: ADMIN_PASSWORD_HASH ist nicht gesetzt.</p>
        )}
        {mode === "dev" && (
          <p className="mt-6 rounded-lg bg-gorse/20 p-3 text-xs text-ink">
            Entwicklungsmodus – Passwort: <code className="font-mono">{DEV_PASSWORD}</code>. Für den Livebetrieb ADMIN_PASSWORD_HASH setzen.
          </p>
        )}
        <LoginForm disabled={mode === "disabled"} />
      </div>
    </main>
  );
}
