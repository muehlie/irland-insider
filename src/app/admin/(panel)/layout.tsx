import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-session";
import { logout } from "../actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { Wordmark } from "@/components/Header";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-dvh bg-mist lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="contours bg-atlantic-deep text-mist lg:sticky lg:top-0 lg:h-dvh">
        <div className="flex items-center justify-between px-5 py-4 lg:block lg:px-6 lg:py-8">
          <Link href="/admin" className="text-[1.3rem]"><Wordmark tone="light" /></Link>
          <p lang="ga" className="ga hidden text-[0.9375rem] text-surf lg:mt-1.5 lg:block">Riarachán – Verwaltung</p>
        </div>
        <AdminNav />
        <div className="hidden space-y-1 px-3 lg:absolute lg:bottom-6 lg:block lg:w-full">
          <Link href="/" target="_blank" className="block rounded-md px-3 py-2 text-[0.9375rem] text-mist/70 transition-colors hover:bg-white/5 hover:text-mist">Webseite ansehen ↗</Link>
          <form action={logout}><button className="w-full rounded-md px-3 py-2 text-left text-[0.9375rem] text-mist/70 transition-colors hover:bg-white/5 hover:text-mist">Abmelden</button></form>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-12">
        {children}
        <form action={logout} className="mt-12 lg:hidden"><button className="text-sm text-ink-soft underline">Abmelden</button></form>
      </main>
    </div>
  );
}
