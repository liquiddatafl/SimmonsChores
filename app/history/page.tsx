"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Completion } from "@/lib/types";

type HistoryItem = Completion & { chores: { name: string; category: string | null } | null };

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { createSupabaseBrowserClient().from("chore_completions").select("*, chores(name, category)").order("completed_at", { ascending: false }).limit(200).then(({data,error}) => { if(error) setError(error.message); else setItems((data as HistoryItem[]) ?? []); }); }, []);
  const groups = items.reduce<Record<string, HistoryItem[]>>((acc, item) => { (acc[item.scheduled_date] ||= []).push(item); return acc; }, {});
  return <section><header className="page-header compact"><div><p className="eyebrow">HISTORY</p><h1>Completed chores</h1><p>Your latest 200 completed tasks.</p></div></header>{error && <div className="error-box">{error}</div>}
    <div className="history-groups">{Object.entries(groups).map(([date, records]) => <div className="history-group" key={date}><h2>{new Intl.DateTimeFormat(undefined,{weekday:"long",month:"long",day:"numeric"}).format(new Date(`${date}T12:00:00`))}</h2>{records.map(item => <div className="history-row" key={item.id}><CheckCircle2 size={22}/><div><strong>{item.chores?.name ?? "Deleted chore"}</strong><span>{item.chores?.category || "General"}</span></div><time>{new Intl.DateTimeFormat(undefined,{hour:"numeric",minute:"2-digit"}).format(new Date(item.completed_at))}</time></div>)}</div>)}</div>
    {!error && items.length === 0 && <div className="empty-state">Completed chores will appear here.</div>}
  </section>;
}
