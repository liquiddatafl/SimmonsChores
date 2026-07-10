"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, RotateCcw, Sparkles } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { frequencyLabel, isChoreDue, localDateKey } from "@/lib/dates";
import type { Chore, Completion } from "@/lib/types";

export default function TodayPage() {
  const [chores, setChores] = useState<Chore[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const today = localDateKey();

  const load = useCallback(async () => {
    setLoading(true); setError("");
    const supabase = createSupabaseBrowserClient();
    const [choresResult, completionResult] = await Promise.all([
      supabase.from("chores").select("*").eq("is_active", true).order("sort_order").order("created_at"),
      supabase.from("chore_completions").select("*").eq("scheduled_date", today)
    ]);
    if (choresResult.error || completionResult.error) setError(choresResult.error?.message || completionResult.error?.message || "Could not load chores.");
    else { setChores(choresResult.data ?? []); setCompletions(completionResult.data ?? []); }
    setLoading(false);
  }, [today]);

  useEffect(() => { load(); }, [load]);
  const due = useMemo(() => chores.filter(chore => isChoreDue(chore)), [chores]);
  const completedIds = useMemo(() => new Set(completions.map(item => item.chore_id)), [completions]);
  const completedCount = due.filter(c => completedIds.has(c.id)).length;

  async function markDone(chore: Chore) {
    const supabase = createSupabaseBrowserClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data, error } = await supabase.from("chore_completions").insert({ chore_id: chore.id, user_id: user.id, scheduled_date: today }).select().single();
    if (error) setError(error.message); else setCompletions(old => [...old, data]);
  }

  async function undo(choreId: string) {
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("chore_completions").delete().eq("chore_id", choreId).eq("scheduled_date", today);
    if (error) setError(error.message); else setCompletions(old => old.filter(c => c.chore_id !== choreId));
  }

  const dateLabel = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  return <section>
    <header className="page-header"><div><p className="eyebrow">TODAY</p><h1>{dateLabel}</h1><p>Keep your space running smoothly, one task at a time.</p></div><div className="progress-ring"><strong>{completedCount}/{due.length}</strong><span>complete</span></div></header>
    {error && <div className="error-box">{error}</div>}
    {loading ? <div className="empty-state">Loading today’s chores…</div> : due.length === 0 ? <div className="empty-state"><Sparkles size={34}/><h2>You’re all clear</h2><p>No chores are scheduled for today.</p></div> :
      <div className="chore-grid">{due.map(chore => {
        const done = completedIds.has(chore.id);
        return <article className={done ? "chore-card complete" : "chore-card"} key={chore.id}>
          <div className="card-top"><span className="category-pill">{chore.category || "General"}</span><span className="frequency">{frequencyLabel(chore)}</span></div>
          <div><h2>{chore.name}</h2>{chore.description && <p>{chore.description}</p>}</div>
          {done ? <button className="done-button completed" onClick={() => undo(chore.id)}><RotateCcw size={21}/> Undo</button> : <button className="done-button" onClick={() => markDone(chore)}><Check size={24}/> Mark done</button>}
        </article>;
      })}</div>}
  </section>;
}
