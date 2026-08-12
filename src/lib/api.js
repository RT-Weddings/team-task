import { supabase } from "./supabase";

/* =============================================================================
   LIVELLO DATI
   Prima l'app usava window.storage con un unico blob {wedding, members,
   tasks, contacts}. Qui teniamo la STESSA forma per la UI, ma i dati vengono
   da 4 tabelle Supabase (e ci tornano). Così le viste restano identiche.
   ========================================================================== */

/* ---- profilo / agenzia dell'utente loggato ---- */
export async function getMyProfile() {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, agency_id, full_name, app_role")
    .eq("id", (await supabase.auth.getUser()).data.user?.id)
    .single();
  if (error) throw error;
  return data;
}

/* ---- elenco matrimoni dell'agenzia (per il selettore) ---- */
export async function listWeddings() {
  const { data, error } = await supabase
    .from("weddings")
    .select("id, couple, event_date, venue")
    .order("event_date", { ascending: true });
  if (error) throw error;
  return data;
}

export async function createWedding({ couple, event_date, venue, agency_id }) {
  const { data, error } = await supabase
    .from("weddings")
    .insert({ couple, event_date: event_date || null, venue, agency_id })
    .select()
    .single();
  if (error) throw error;
  return data;
}

/* ---- carica una board completa e la assembla nella forma della UI ---- */
export async function getBoard(weddingId) {
  const [w, m, t, v] = await Promise.all([
    supabase.from("weddings").select("*").eq("id", weddingId).single(),
    supabase.from("team_members").select("*").eq("wedding_id", weddingId),
    supabase.from("tasks").select("*").eq("wedding_id", weddingId),
    supabase.from("vendors").select("*").eq("wedding_id", weddingId),
  ]);
  for (const r of [w, m, t, v]) if (r.error) throw r.error;

  const members = m.data.map((x) => ({ id: x.id, name: x.name, role: x.role, color: x.color }));
  const nameById = Object.fromEntries(members.map((x) => [x.id, x.name]));

  const tasks = t.data.map((x) => ({
    id: x.id,
    time: (x.task_time || "12:00").slice(0, 5),
    phase: x.phase,
    assignee: x.assignee_id ? nameById[x.assignee_id] : "Team",
    priority: x.priority,
    note: x.note || "",
    done: x.done,
  }));

  const contacts = v.data.map((x) => ({ id: x.id, role: x.role, name: x.name, phone: x.phone }));

  return {
    wedding: { id: w.data.id, couple: w.data.couple, date: w.data.event_date, venue: w.data.venue },
    members,
    tasks,
    contacts,
  };
}

/* ---- helper: nome assegnatario -> id del team_member (null = "Team") ---- */
const assigneeId = (name, members) =>
  name === "Team" ? null : (members.find((m) => m.name === name)?.id ?? null);

/* ---- TASK ---- */
export async function toggleTask(id, done) {
  const { error } = await supabase.from("tasks").update({ done }).eq("id", id);
  if (error) throw error;
}

export async function upsertTask(weddingId, task, members, isNew) {
  const row = {
    wedding_id: weddingId,
    title: task.title,
    task_time: task.time,
    phase: task.phase,
    assignee_id: assigneeId(task.assignee, members),
    priority: task.priority,
    note: task.note,
    done: task.done,
  };
  const q = isNew
    ? supabase.from("tasks").insert(row)
    : supabase.from("tasks").update(row).eq("id", task.id);
  const { error } = await q;
  if (error) throw error;
}

export async function deleteTask(id) {
  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) throw error;
}

/* ---- TEAM MEMBERS ---- */
export async function addMember(weddingId, member) {
  const { error } = await supabase.from("team_members").insert({
    wedding_id: weddingId, name: member.name, role: member.role, color: member.color,
  });
  if (error) throw error;
}
export async function updateMember(id, fields) {
  const { error } = await supabase.from("team_members").update(fields).eq("id", id);
  if (error) throw error;
}
export async function deleteMember(id) {
  const { error } = await supabase.from("team_members").delete().eq("id", id);
  if (error) throw error;
}

/* ---- WEDDING ---- */
export async function updateWedding(id, fields) {
  const patch = {};
  if ("couple" in fields) patch.couple = fields.couple;
  if ("venue" in fields) patch.venue = fields.venue;
  if ("date" in fields) patch.event_date = fields.date || null;
  const { error } = await supabase.from("weddings").update(patch).eq("id", id);
  if (error) throw error;
}

/* ---- VENDORS ---- */
export async function addVendor(weddingId) {
  const { error } = await supabase.from("vendors").insert({ wedding_id: weddingId, role: "Fornitore", name: "", phone: "" });
  if (error) throw error;
}
export async function updateVendor(id, fields) {
  const { error } = await supabase.from("vendors").update(fields).eq("id", id);
  if (error) throw error;
}
export async function deleteVendor(id) {
  const { error } = await supabase.from("vendors").delete().eq("id", id);
  if (error) throw error;
}

/* ---- REALTIME ---- */
export function subscribeBoard(weddingId, onChange) {
  const filter = `wedding_id=eq.${weddingId}`;
  const channel = supabase
    .channel(`board-${weddingId}`)
    .on("postgres_changes", { event: "*", schema: "public", table: "tasks", filter }, onChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "team_members", filter }, onChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "vendors", filter }, onChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "weddings", filter: `id=eq.${weddingId}` }, onChange)
    .subscribe();
  return () => supabase.removeChannel(channel);
}