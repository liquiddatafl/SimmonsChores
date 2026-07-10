"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarCheck2, ClipboardList, History, LogOut } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const items = [
  { href: "/", label: "Today", icon: CalendarCheck2 },
  { href: "/manage", label: "Chores", icon: ClipboardList },
  { href: "/history", label: "History", icon: History },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  if (pathname === "/login") return <>{children}</>;

  async function signOut() {
    await createSupabaseBrowserClient().auth.signOut();
    router.replace("/login");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">✓</span><span>ChoreFlow</span></div>
        <nav>
          {items.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={pathname === href ? "nav-link active" : "nav-link"}>
              <Icon size={23} /><span>{label}</span>
            </Link>
          ))}
        </nav>
        <button className="nav-link signout" onClick={signOut}><LogOut size={23} /><span>Sign out</span></button>
      </aside>
      <main className="main-content">{children}</main>
      <nav className="bottom-nav">
        {items.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className={pathname === href ? "bottom-link active" : "bottom-link"}>
            <Icon size={22} /><span>{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
