"use client";

import { FormEvent, useEffect, useState } from "react";
import { Edit3, Plus, Trash2, X } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { frequencyLabel } from "@/lib/dates";
import type { Chore, Frequency } from "@/lib/types";

const blank = { name: "", description: "", category: "", frequency: "daily" as Frequency, weekday: 1, day_of_month: 1 };

export default function ManagePage() {
  const [chores, setChores] = useState<Chore[]>([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const { data, error } = await createSupabaseBrowserClient().from("chores").select("*").order("is_active", { ascending: false }).order("sort_order").order("created_at");
    if (error) setError(error.message); else setChores(data ?? []);
  }
  useEffect(() => { load(); }, []);

  function startEdit(chore: Chore) {
    setEditing(chore.id); setForm({ name: chore.name, description: chore.description ?? "", category: chore.category ?? "", frequency: chore.frequency, weekday: chore.weekday ?? 1, day_of_month: chore.day_of_month ?? 1 }); setOpen(true);
  }
  function close() { setOpen(false); setEditing(null); setForm(blank); }

  async function save(event: FormEvent) {
    event.preventDefault(); setError("");
    const supabase = createSupabaseBrowserClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const payload = { user_id: user.id, name: form.name.trim(), description: form.description.trim() || null, category: form.category.trim() || null, frequency: form.frequency, weekday: form.frequency === "weekly" ? form.weekday : null, day_of_month: form.frequency === "monthly" ? form.day_of_month : null, updated_at: new Date().toISOString() };
    const result = editing ? await supabase.from("chores").update(payload).eq("id", editing) : await supabase.from("chores").insert(payload);
    if (result.error) setError(result.error.message); else { close(); load(); }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this chore and its completion history?")) return;
    const { error } = await createSupabaseBrowserClient().from("chores").delete().eq("id", id);
    if (error) setError(error.message); else load();
  }

  async function toggle(chore: Chore) {
    const { error } = await createSupabaseBrowserClient().from("chores").update({ is_active: !chore.is_active, updated_at: new Date().toISOString() }).eq("id", chore.id);
    if (error) setError(error.message); else load();
  }

  return <section>
    <header className="page-header compact"><div><p className="eyebrow">MANAGE</p><h1>Your chores</h1><p>Create schedules that repeat automatically.</p></div><button className="primary-button" onClick={() => setOpen(true)}><Plus size={20}/> Add chore</button></header>
    {error && <div className="error-box">{error}</div>}
    <div className="manage-list">{chores.map(chore => <article className={!chore.is_active ? "manage-row inactive" : "manage-row"} key={chore.id}>
      <div><div className="row-title"><h2>{chore.name}</h2><span className="category-pill">{chore.category || "General"}</span></div><p>{frequencyLabel(chore)}{chore.description ? ` · ${chore.description}` : ""}</p></div>
      <div className="row-actions"><button className="text-button" onClick={() => toggle(chore)}>{chore.is_active ? "Pause" : "Activate"}</button><button className="icon-button" aria-label="Edit" onClick={() => startEdit(chore)}><Edit3 size={20}/></button><button className="icon-button danger" aria-label="Delete" onClick={() => remove(chore.id)}><Trash2 size={20}/></button></div>
    </article>)}</div>
    {open && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && close()}><div className="modal"><button className="modal-close" onClick={close}><X/></button><h2>{editing ? "Edit chore" : "Add a chore"}</h2><form onSubmit={save} className="chore-form">
      <label>Chore name<input required maxLength={80} value={form.name} onChange={e => setForm({...form, name: e.target.value})}/></label>
      <label>Description<textarea rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})}/></label>
      <label>Category<input placeholder="Kitchen, Bedroom, Pets…" value={form.category} onChange={e => setForm({...form, category: e.target.value})}/></label>
      <label>Repeat<select value={form.frequency} onChange={e => setForm({...form, frequency: e.target.value as Frequency})}><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select></label>
      {form.frequency === "weekly" && <label>Day of week<select value={form.weekday} onChange={e => setForm({...form, weekday: Number(e.target.value)})}>{["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"].map((d,i)=><option value={i} key={d}>{d}</option>)}</select></label>}
      {form.frequency === "monthly" && <label>Day of month<input type="number" min="1" max="31" value={form.day_of_month} onChange={e => setForm({...form, day_of_month: Number(e.target.value)})}/><small>Dates after the end of a shorter month run on its final day.</small></label>}
      <button className="primary-button full">{editing ? "Save changes" : "Create chore"}</button>
    </form></div></div>}
  </section>;
}
