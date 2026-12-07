import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-session";
import { logout } from "../actions";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-dvh bg-[#f3f1ea] lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="bg-moss-950 text-cream lg:sticky lg:top-0 lg:h-dvh">
        <div className="flex items-center justify-between px-5 py-4 lg:block lg:px-6 lg:py-8">
          <Link href="/admin" className="font-serif text-xl">irland<span className="italic text-gold-light">insider</span></Link>
          <p className="hidden text-xs text-cream/50 lg:mt-1 lg:block">Verwaltung</p>
        </div>
        <AdminNav />
        <div className="hidden space-y-1 px-3 lg:absolute lg:bottom-6 lg:block lg:w-full">
          <Link href="/" target="_blank" className="block rounded-lg px-3 py-2 text-sm text-cream/70 hover:bg-white/5">Webseite ansehen ↗</Link>
          <form action={logout}><button className="w-full rounded-lg px-3 py-2 text-left text-sm text-cream/70 hover:bg-white/5">Abmelden</button></form>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-12">
        {children}
        <form action={logout} className="mt-12 lg:hidden"><button className="text-sm text-stone-soft underline">Abmelden</button></form>
      </main>
    </div>
  );
}
