import type { Metadata, Viewport } from "next";
import "./globals.css";
import AuthGate from "@/components/AuthGate";
import AppShell from "@/components/AppShell";
import ServiceWorkerRegistration from "@/components/ServiceWorkerRegistration";

export const metadata: Metadata = {
  title: "ChoreFlow",
  description: "A simple tablet-first daily chore tracker",
  applicationName: "ChoreFlow",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "ChoreFlow" },
};

export const viewport: Viewport = { themeColor: "#5f6f52", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><ServiceWorkerRegistration /><AuthGate><AppShell>{children}</AppShell></AuthGate></body></html>;
}
