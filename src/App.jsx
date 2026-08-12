import React, { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "./lib/supabase";
import * as api from "./lib/api";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Instrument+Sans:wght@400;500;600&family=Space+Mono:wght@400;700&display=swap');
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
.wd-root { --porcelain:#F4F7FA; --card:#FFFFFF; --ink:#1B2436; --muted:#7C8AA0;
  --mist:#DCE6EF; --claret:#233A63; --amber:#4F7CC2;
  font-family:'Instrument Sans', system-ui, sans-serif; color:var(--ink);
  background:var(--porcelain); max-width:480px; margin:0 auto; min-height:100vh;
  position:relative; padding-bottom:78px; }
.wd-mono { font-family:'Space Mono', ui-monospace, monospace; }
.wd-serif { font-family:'Fraunces', Georgia, serif; }
.wd-head { padding:18px 18px 14px; position:sticky; top:0; z-index:20;
  background:linear-gradient(180deg, var(--porcelain) 78%, rgba(244,242,237,0)); }
.wd-couple { font-family:'Fraunces',serif; font-size:26px; font-weight:600; line-height:1.05; letter-spacing:-.01em; }
.wd-meta { display:flex; gap:6px; align-items:center; color:var(--muted); font-size:12.5px; margin-top:3px; }
.wd-clock { margin-left:auto; font-family:'Space Mono',monospace; font-weight:700; font-size:13px;
  color:var(--claret); background:#fff; border:1px solid var(--mist); padding:3px 9px; border-radius:999px; }
.wd-prog { margin-top:12px; }
.wd-prog-bar { height:7px; background:var(--mist); border-radius:999px; overflow:hidden; }
.wd-prog-fill { height:100%; background:var(--claret); border-radius:999px; transition:width .35s ease; }
.wd-prog-lbl { display:flex; justify-content:space-between; font-size:11.5px; color:var(--muted);
  margin-top:5px; text-transform:uppercase; letter-spacing:.06em; }
.wd-chips { display:flex; gap:7px; overflow-x:auto; padding:2px 18px 12px; scrollbar-width:none; }
.wd-chips::-webkit-scrollbar { display:none; }
.wd-chip { flex:0 0 auto; border:1px solid var(--mist); background:#fff; color:var(--ink); font-size:13px;
  font-weight:500; padding:7px 13px; border-radius:999px; cursor:pointer; white-space:nowrap; }
.wd-chip.on { background:var(--ink); color:#fff; border-color:var(--ink); }
.wd-chip .n { color:var(--muted); font-size:11px; margin-left:5px; }
.wd-chip.on .n { color:#C9C4CC; }
.wd-stream { padding:0 18px 24px; }
.wd-band { display:flex; align-items:baseline; gap:9px; margin:20px 0 8px; padding-bottom:6px; border-bottom:1px solid var(--mist); }
.wd-band .dot { width:9px; height:9px; border-radius:50%; align-self:center; }
.wd-band .lbl { font-size:12px; font-weight:600; text-transform:uppercase; letter-spacing:.1em; }
.wd-band.cur .lbl { color:var(--claret); }
.wd-band .t { margin-left:auto; font-family:'Space Mono',monospace; font-size:11px; color:var(--muted); }
.wd-now { display:flex; align-items:center; gap:8px; margin:12px 0; }
.wd-now .line { flex:1; height:2px; background:var(--amber); border-radius:2px; }
.wd-now .tag { font-family:'Space Mono',monospace; font-weight:700; font-size:11px; color:#fff;
  background:var(--amber); padding:2px 8px; border-radius:999px; letter-spacing:.05em; }
.wd-row { display:flex; gap:11px; align-items:stretch; margin:7px 0; }
.wd-time { font-family:'Space Mono',monospace; font-size:12.5px; color:var(--muted); padding-top:13px; width:42px; flex:0 0 42px; text-align:right; }
.wd-card { flex:1; background:var(--card); border:1px solid var(--mist); border-left:3px solid var(--pc,#ccc);
  border-radius:12px; padding:11px 13px; cursor:pointer; display:flex; gap:11px; align-items:flex-start;
  transition:transform .08s ease, opacity .2s ease; }
.wd-card:active { transform:scale(.985); }
.wd-check { width:22px; height:22px; border-radius:7px; border:2px solid var(--mist); flex:0 0 22px;
  margin-top:1px; display:grid; place-items:center; }
.wd-check.done { background:var(--ink); border-color:var(--ink); }
.wd-body { flex:1; min-width:0; }
.wd-title { font-size:14.5px; font-weight:500; line-height:1.25; }
.wd-sub { display:flex; gap:8px; align-items:center; margin-top:4px; flex-wrap:wrap; }
.wd-who { font-size:12px; color:var(--ink); background:var(--porcelain); padding:2px 8px; border-radius:999px; font-weight:500; }
.wd-note { font-size:12px; color:var(--muted); }
.wd-crit { font-size:10px; font-weight:700; color:var(--claret); border:1px solid var(--claret);
  padding:1px 6px; border-radius:999px; letter-spacing:.05em; }
.wd-card.done .wd-title { text-decoration:line-through; color:var(--muted); }
.wd-card.done { opacity:.62; }
.wd-edit { flex:0 0 auto; color:var(--muted); background:none; border:none; cursor:pointer; padding:2px; align-self:center; }
.wd-pad { padding:4px 18px 24px; }
.wd-mcard { background:#fff; border:1px solid var(--mist); border-radius:14px; padding:14px; margin-bottom:10px; }
.wd-mtop { display:flex; align-items:center; gap:11px; }
.wd-av { width:38px; height:38px; border-radius:50%; display:grid; place-items:center; color:#fff;
  font-weight:600; font-size:15px; font-family:'Fraunces',serif; flex:0 0 38px; }
.wd-mname { font-weight:600; font-size:15.5px; }
.wd-mrole { font-size:12px; color:var(--muted); }
.wd-mstat { margin-left:auto; text-align:right; }
.wd-mstat b { font-family:'Space Mono',monospace; font-size:16px; }
.wd-mstat span { display:block; font-size:10.5px; color:var(--muted); text-transform:uppercase; letter-spacing:.06em; }
.wd-mbar { height:5px; background:var(--mist); border-radius:999px; margin-top:11px; overflow:hidden; }
.wd-mbar div { height:100%; border-radius:999px; }
.wd-ccard { display:flex; align-items:center; gap:12px; background:#fff; border:1px solid var(--mist);
  border-radius:14px; padding:12px 14px; margin-bottom:9px; }
.wd-crole { font-size:11.5px; color:var(--muted); text-transform:uppercase; letter-spacing:.06em; }
.wd-cname { font-weight:600; font-size:15px; }
.wd-call { margin-left:auto; text-decoration:none; background:var(--claret); color:#fff; width:42px; height:42px;
  border-radius:50%; display:grid; place-items:center; flex:0 0 42px; }
.wd-sec { font-size:12px; font-weight:600; text-transform:uppercase; letter-spacing:.1em; color:var(--muted); margin:22px 0 10px; }
.wd-field { margin-bottom:11px; }
.wd-field label { display:block; font-size:12px; color:var(--muted); margin-bottom:5px; }
.wd-input, .wd-select, .wd-ta { width:100%; font-family:inherit; font-size:15px; color:var(--ink);
  background:#fff; border:1px solid var(--mist); border-radius:11px; padding:11px 12px; }
.wd-input:focus, .wd-select:focus, .wd-ta:focus { outline:2px solid var(--claret); outline-offset:0; border-color:transparent; }
.wd-ta { resize:vertical; min-height:56px; }
.wd-2 { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
.wd-btn { width:100%; background:var(--ink); color:#fff; border:none; border-radius:12px; padding:13px;
  font-size:15px; font-weight:600; cursor:pointer; font-family:inherit; }
.wd-btn.claret { background:var(--claret); }
.wd-btn.ghost { background:#fff; color:var(--ink); border:1px solid var(--mist); }
.wd-btn.danger { background:#fff; color:var(--claret); border:1px solid var(--claret); }
.wd-btn.sm { padding:9px; font-size:13.5px; }
.wd-add { display:flex; align-items:center; justify-content:center; gap:7px; border:1.5px dashed var(--mist);
  background:#fff; color:var(--muted); width:100%; border-radius:12px; padding:12px; font-size:14px;
  cursor:pointer; font-family:inherit; font-weight:500; }
.wd-toggle { display:flex; gap:8px; }
.wd-toggle button { flex:1; border:1px solid var(--mist); background:#fff; color:var(--ink); border-radius:11px;
  padding:10px; font-size:13.5px; cursor:pointer; font-family:inherit; font-weight:500; }
.wd-toggle button.on { background:var(--claret); color:#fff; border-color:var(--claret); }
.wd-listrow { display:flex; align-items:center; gap:10px; background:#fff; border:1px solid var(--mist);
  border-radius:11px; padding:10px 12px; margin-bottom:8px; }
.wd-del { margin-left:auto; background:none; border:none; color:var(--muted); cursor:pointer; font-size:19px; line-height:1; padding:0 4px; }
.wd-scrim { position:fixed; inset:0; background:rgba(41,36,48,.42); display:flex; align-items:flex-end;
  justify-content:center; z-index:60; animation:wdFade .18s ease; }
@keyframes wdFade { from{opacity:0} to{opacity:1} }
.wd-sheet { background:var(--porcelain); width:100%; max-width:480px; border-radius:22px 22px 0 0;
  padding:8px 18px 26px; max-height:88vh; overflow-y:auto; animation:wdUp .22s cubic-bezier(.2,.8,.2,1); }
@keyframes wdUp { from{transform:translateY(24px)} to{transform:translateY(0)} }
.wd-grab { width:38px; height:4px; background:var(--mist); border-radius:999px; margin:6px auto 14px; }
.wd-sheet h3 { font-family:'Fraunces',serif; font-size:21px; font-weight:600; margin:0 0 4px; }
.wd-tabs { position:fixed; bottom:0; left:50%; transform:translateX(-50%); width:100%; max-width:480px;
  background:#fff; border-top:1px solid var(--mist); display:flex; z-index:40;
  padding:8px 6px calc(8px + env(safe-area-inset-bottom,0)); }
.wd-tab { flex:1; background:none; border:none; cursor:pointer; display:flex; flex-direction:column;
  align-items:center; gap:3px; color:var(--muted); font-family:inherit; font-size:10.5px; font-weight:500; padding:4px; }
.wd-tab.on { color:var(--claret); }
.wd-tab svg { width:23px; height:23px; }
.wd-empty { text-align:center; color:var(--muted); padding:44px 20px; }
.wd-empty .wd-serif { font-size:19px; color:var(--ink); margin-bottom:6px; }
.wd-loading { display:grid; place-items:center; min-height:80vh; color:var(--muted); font-family:'Space Mono',monospace; font-size:13px; }
.wd-center { min-height:100vh; display:flex; flex-direction:column; justify-content:center; padding:32px 26px; }
.wd-brand { font-family:'Fraunces',serif; font-size:34px; font-weight:600; line-height:1; letter-spacing:-.02em; }
.wd-brand span { color:var(--claret); }
.wd-tag { color:var(--muted); font-size:14px; margin:8px 0 30px; }
.wd-pick { display:flex; align-items:center; gap:12px; background:#fff; border:1px solid var(--mist);
  border-radius:14px; padding:15px; margin-bottom:10px; cursor:pointer; text-align:left; width:100%; font-family:inherit; }
.wd-pick .cal { width:44px; height:44px; border-radius:10px; background:var(--porcelain); display:grid;
  place-items:center; font-family:'Space Mono',monospace; font-size:11px; color:var(--claret); flex:0 0 44px; }
.wd-pick .cp { font-family:'Fraunces',serif; font-size:16px; font-weight:600; }
.wd-pick .vn { font-size:12.5px; color:var(--muted); }
`;

const PHASES = [
  { id: "prep", label: "Preparativi", color: "#6C7A8A" },
  { id: "cerimonia", label: "Cerimonia", color: "#233A63" },
  { id: "aperitivo", label: "Aperitivo", color: "#7FA8C9" },
  { id: "cena", label: "Cena", color: "#4E8390" },
  { id: "festa", label: "Festa", color: "#5B6BA8" },
  { id: "chiusura", label: "Chiusura", color: "#575561" },
];
const phaseOf = (id) => PHASES.find((p) => p.id === id) || PHASES[0];
const phaseIndex = (id) => PHASES.findIndex((p) => p.id === id);
const PALETTE = ["#233A63", "#4E8390", "#7FA8C9", "#6C7A8A", "#5B6BA8", "#575561"];

const nowMinutes = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const clock = () => new Date().toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "long" }) : "";

const Ico = {
  live: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>,
  team: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="8" r="3"/><path d="M4 20c0-3 2-5 5-5s5 2 5 5"/><path d="M16 6a3 3 0 0 1 0 5M17 20c0-2-.8-3.6-2-4.5"/></svg>,
  phone: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 3h3l1.5 5-2 1.5a12 12 0 0 0 6 6l1.5-2 5 1.5v3a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z"/></svg>,
  setup: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h11M4 12h16M4 18h8"/><circle cx="18" cy="6" r="2"/><circle cx="9" cy="18" r="2"/></svg>,
  call: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" strokeWidth="2"><path d="M6 3h3l1.5 5-2 1.5a12 12 0 0 0 6 6l1.5-2 5 1.5v3a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z"/></svg>,
  check: <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#fff" strokeWidth="3.2"><path d="M5 12l4 4L19 6"/></svg>,
  pen: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 20h4L18 10l-4-4L4 16v4zM14 6l4 4"/></svg>,
  plus: <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>,
};

export default function App() {
  const [session, setSession] = useState(undefined);
  const [profile, setProfile] = useState(null);
  const [weddings, setWeddings] = useState(null);
  const [pickedId, setPickedId] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) { setProfile(null); setWeddings(null); return; }
    (async () => {
      try {
        const p = await api.getMyProfile();
        setProfile(p);
        if (p.agency_id) setWeddings(await api.listWeddings());
      } catch (e) { console.error(e); }
    })();
  }, [session]);

  if (session === undefined) return <Shell><div className="wd-loading">…</div></Shell>;
  if (!session) return <Shell><Login /></Shell>;
  if (!profile) return <Shell><div className="wd-loading">Carico il profilo…</div></Shell>;
  if (!profile.agency_id) return <Shell><NoAgency /></Shell>;
  if (!pickedId) return <Shell><WeddingPicker weddings={weddings} agencyId={profile.agency_id}
    onPick={setPickedId} onCreated={async (id) => { setWeddings(await api.listWeddings()); setPickedId(id); }} /></Shell>;

  return <Board weddingId={pickedId} onExit={() => setPickedId(null)} />;
}

const Shell = ({ children }) => (<div className="wd-root"><style>{CSS}</style>{children}</div>);

function Login() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const send = async () => {
    const { error } = await supabase.auth.signInWithOtp({
      email, options: { emailRedirectTo: window.location.origin },
    });
    if (error) alert(error.message); else setSent(true);
  };
  return (
    <div className="wd-center">
      <img src="/logo.png" alt="Roberta Torresan" style={{ width: "82%", maxWidth: 300, display: "block", margin: "0 auto 22px" }} />
      <div className="wd-tag">Il command center del tuo wedding day.</div>
      {sent ? (
        <div className="wd-mcard"><b>Controlla la mail.</b><div style={{ color: "var(--muted)", fontSize: 14, marginTop: 4 }}>
          Ti abbiamo mandato un link per entrare, senza password.</div></div>
      ) : (
        <>
          <div className="wd-field"><label>La tua email</label>
            <input className="wd-input" type="email" value={email} placeholder="nome@agenzia.it"
              onChange={(e) => setEmail(e.target.value)} /></div>
          <button className="wd-btn claret" disabled={!email.includes("@")}
            style={{ opacity: email.includes("@") ? 1 : .5 }} onClick={send}>Invia link di accesso</button>
        </>
      )}
    </div>
  );
}

function NoAgency() {
  return (
    <div className="wd-center">
      <div className="wd-brand">Quasi pronto</div>
      <div className="wd-tag">Il tuo profilo non è ancora collegato a un'agenzia.
        Crea l'agenzia e collega il profilo dal SQL Editor, poi ricarica.</div>
      <button className="wd-btn ghost" onClick={() => supabase.auth.signOut()}>Esci</button>
    </div>
  );
}

function WeddingPicker({ weddings, agencyId, onPick, onCreated }) {
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ couple: "", event_date: "", venue: "" });
  const create = async () => {
    const w = await api.createWedding({ ...f, agency_id: agencyId });
    setAdding(false); onCreated(w.id);
  };
  return (
    <div style={{ padding: "32px 22px" }}>
      <img src="/logo.png" alt="Roberta Torresan" style={{ width: 190, display: "block", margin: "0 auto 24px" }} /><div className="wd-brand" style={{ fontSize: 26 }}>I tuoi matrimoni</div>
      <div className="wd-tag">Scegli l'evento da coordinare.</div>
      {(weddings || []).map((w) => (
        <button key={w.id} className="wd-pick" onClick={() => onPick(w.id)}>
          <div className="cal">{w.event_date ? new Date(w.event_date).getDate() : "—"}</div>
          <div><div className="cp">{w.couple}</div><div className="vn">{fmtDate(w.event_date)} · {w.venue || "location da definire"}</div></div>
        </button>
      ))}
      {weddings && weddings.length === 0 && <div className="wd-empty" style={{ padding: "20px 0" }}>Nessun matrimonio ancora.</div>}

      {adding ? (
        <div className="wd-mcard" style={{ marginTop: 10 }}>
          <div className="wd-field"><label>Sposi</label>
            <input className="wd-input" value={f.couple} placeholder="Anna & Marco" onChange={(e) => setF({ ...f, couple: e.target.value })} /></div>
          <div className="wd-2">
            <div className="wd-field"><label>Data</label>
              <input className="wd-input" type="date" value={f.event_date} onChange={(e) => setF({ ...f, event_date: e.target.value })} /></div>
            <div className="wd-field"><label>Location</label>
              <input className="wd-input" value={f.venue} onChange={(e) => setF({ ...f, venue: e.target.value })} /></div>
          </div>
          <button className="wd-btn claret" disabled={!f.couple.trim()} style={{ opacity: f.couple.trim() ? 1 : .5 }} onClick={create}>Crea matrimonio</button>
        </div>
      ) : (
        <button className="wd-add" style={{ marginTop: 6 }} onClick={() => setAdding(true)}>{Ico.plus} Nuovo matrimonio</button>
      )}
      <button className="wd-btn ghost sm" style={{ marginTop: 20 }} onClick={() => supabase.auth.signOut()}>Esci</button>
    </div>
  );
}

function Board({ weddingId, onExit }) {
  const [board, setBoard] = useState(null);
  const [tab, setTab] = useState("live");
  const [filter, setFilter] = useState("Tutti");
  const [now, setNow] = useState(nowMinutes());
  const [editing, setEditing] = useState(null);
  const debounce = useRef(null);

  const refetch = useCallback(async () => {
    try { setBoard(await api.getBoard(weddingId)); } catch (e) { console.error(e); }
  }, [weddingId]);

  useEffect(() => {
    refetch();
    const unsub = api.subscribeBoard(weddingId, () => {
      clearTimeout(debounce.current);
      debounce.current = setTimeout(refetch, 250);
    });
    const t = setInterval(() => setNow(nowMinutes()), 30000);
    return () => { unsub(); clearInterval(t); clearTimeout(debounce.current); };
  }, [weddingId, refetch]);

  if (!board) return <Shell><div className="wd-loading">Carico la scaletta…</div></Shell>;

  const { wedding, members, tasks, contacts } = board;
  const sorted = [...tasks].sort((a, b) =>
    phaseIndex(a.phase) - phaseIndex(b.phase) || toMin(a.time) - toMin(b.time));
  const visible = filter === "Tutti" ? sorted : sorted.filter((t) => t.assignee === filter);
  const doneCount = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  const toggle = async (id) => {
    const cur = tasks.find((t) => t.id === id);
    setBoard({ ...board, tasks: tasks.map((t) => t.id === id ? { ...t, done: !t.done } : t) });
    try { await api.toggleTask(id, !cur.done); } catch (e) { console.error(e); refetch(); }
  };
  const saveTask = async (task, isNew) => {
    try { await api.upsertTask(weddingId, task, members, isNew); } catch (e) { alert(e.message); }
    setEditing(null); refetch();
  };
  const delTask = async (id) => { try { await api.deleteTask(id); } catch (e) { alert(e.message); } setEditing(null); refetch(); };

  let curPhase = null;
  for (const p of PHASES) {
    const ts = tasks.filter((t) => t.phase === p.id).map((t) => toMin(t.time));
    if (ts.length && now >= Math.min(...ts)) curPhase = p.id;
  }

  return (
    <div className="wd-root">
      <style>{CSS}</style>

      {tab === "live" && (
        <>
          <div className="wd-head">
            <div className="wd-couple wd-serif">{wedding.couple}</div>
            <div className="wd-meta">
              <span>{fmtDate(wedding.date) || "data da definire"}</span><span>·</span><span>{wedding.venue || "location"}</span>
              <span className="wd-clock">{clock()}</span>
            </div>
            <div className="wd-prog">
              <div className="wd-prog-bar"><div className="wd-prog-fill" style={{ width: pct + "%" }} /></div>
              <div className="wd-prog-lbl"><span>{doneCount} di {tasks.length} completati</span><span>{pct}%</span></div>
            </div>
          </div>
          <div className="wd-chips">
            {["Tutti", ...members.map((m) => m.name)].map((name) => {
              const cnt = name === "Tutti" ? tasks.length : tasks.filter((t) => t.assignee === name).length;
              return (
                <button key={name} className={"wd-chip" + (filter === name ? " on" : "")} onClick={() => setFilter(name)}>
                  {name}<span className="n">{cnt}</span>
                </button>
              );
            })}
          </div>
          <div className="wd-stream">
            {visible.length === 0 && (
              <div className="wd-empty"><div className="wd-serif">Nessun task</div>Niente assegnato a {filter}.</div>
            )}
            {(() => {
              let lastPhase = null, nowPlaced = false;
              const out = [];
              visible.forEach((t) => {
                if (t.phase !== lastPhase) {
                  const p = phaseOf(t.phase);
                  const times = tasks.filter((x) => x.phase === p.id).map((x) => toMin(x.time)).sort((a, b) => a - b);
                  const first = times[0];
                  out.push(
                    <div key={"b" + t.phase} className={"wd-band" + (curPhase === t.phase ? " cur" : "")}>
                      <span className="dot" style={{ background: p.color }} />
                      <span className="lbl">{p.label}</span>
                      <span className="t">{first != null ? String(Math.floor(first / 60)).padStart(2, "0") + ":" + String(first % 60).padStart(2, "0") : ""}</span>
                    </div>
                  );
                  lastPhase = t.phase;
                }
                if (!nowPlaced && toMin(t.time) > now && filter === "Tutti") {
                  out.push(<div key="now" className="wd-now"><span className="tag wd-mono">ADESSO {clock()}</span><span className="line" /></div>);
                  nowPlaced = true;
                }
                const p = phaseOf(t.phase);
                out.push(
                  <div key={t.id} className="wd-row">
                    <div className="wd-time">{t.time}</div>
                    <div className={"wd-card" + (t.done ? " done" : "")} style={{ "--pc": p.color }} onClick={() => toggle(t.id)}>
                      <div className={"wd-check" + (t.done ? " done" : "")}>{t.done && Ico.check}</div>
                      <div className="wd-body">
                        <div className="wd-title">{t.title}</div>
                        <div className="wd-sub">
                          <span className="wd-who">{t.assignee}</span>
                          {t.priority === "critical" && <span className="wd-crit">CRITICO</span>}
                          {t.note && <span className="wd-note">{t.note}</span>}
                        </div>
                      </div>
                      <button className="wd-edit" onClick={(e) => { e.stopPropagation(); setEditing(t); }}>{Ico.pen}</button>
                    </div>
                  </div>
                );
              });
              return out;
            })()}
          </div>
        </>
      )}

      {tab === "team" && (
        <>
          <div className="wd-head"><div className="wd-couple wd-serif" style={{ fontSize: 22 }}>Il team</div>
            <div className="wd-meta"><span>Chi fa cosa, a colpo d'occhio</span></div></div>
          <div className="wd-pad">
            {members.map((m) => {
              const mine = tasks.filter((t) => t.assignee === m.name);
              const done = mine.filter((t) => t.done).length;
              const p = mine.length ? (done / mine.length) * 100 : 0;
              return (
                <div key={m.id} className="wd-mcard" style={{ cursor: "pointer" }} onClick={() => { setFilter(m.name); setTab("live"); }}>
                  <div className="wd-mtop">
                    <div className="wd-av" style={{ background: m.color }}>{m.name[0]}</div>
                    <div><div className="wd-mname">{m.name}</div><div className="wd-mrole">{m.role}</div></div>
                    <div className="wd-mstat"><b>{done}/{mine.length}</b><span>fatti</span></div>
                  </div>
                  <div className="wd-mbar"><div style={{ width: p + "%", background: m.color }} /></div>
                </div>
              );
            })}
            <div style={{ fontSize: 12.5, color: "var(--muted)", textAlign: "center", marginTop: 14 }}>
              Tocca una persona per vedere solo i suoi task.</div>
          </div>
        </>
      )}

      {tab === "contatti" && (
        <>
          <div className="wd-head"><div className="wd-couple wd-serif" style={{ fontSize: 22 }}>Fornitori</div>
            <div className="wd-meta"><span>Chiamata diretta</span></div></div>
          <div className="wd-pad">
            {contacts.map((c) => (
              <div key={c.id} className="wd-ccard">
                <div><div className="wd-crole">{c.role}</div><div className="wd-cname">{c.name}</div></div>
                {c.phone && <a className="wd-call" href={"tel:" + c.phone.replace(/\s/g, "")}>{Ico.call}</a>}
              </div>
            ))}
            {contacts.length === 0 && <div className="wd-empty">Nessun fornitore. Aggiungili da Setup.</div>}
          </div>
        </>
      )}

      {tab === "setup" && (
        <Setup key={weddingId} board={board} weddingId={weddingId} members={members}
          onNewTask={() => setEditing("new")} onEditTask={setEditing} onExit={onExit} refetch={refetch} />
      )}

      {editing && (
        <TaskForm task={editing === "new" ? null : editing} members={members}
          onSave={(t) => saveTask(t, editing === "new")} onDelete={delTask} onClose={() => setEditing(null)} />
      )}

      <nav className="wd-tabs">
        {[["live", "Oggi", Ico.live], ["team", "Team", Ico.team], ["contatti", "Contatti", Ico.phone], ["setup", "Setup", Ico.setup]].map(([id, lbl, ico]) => (
          <button key={id} className={"wd-tab" + (tab === id ? " on" : "")} onClick={() => setTab(id)}>{ico}<span>{lbl}</span></button>
        ))}
      </nav>
    </div>
  );
}

function TaskForm({ task, members, onSave, onDelete, onClose }) {
  const [f, setF] = useState(task || { time: "12:00", phase: "cerimonia", title: "",
    assignee: members[0]?.name || "Team", priority: "normal", note: "", done: false });
  const up = (k, v) => setF((s) => ({ ...s, [k]: v }));
  return (
    <div className="wd-scrim" onClick={onClose}>
      <div className="wd-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="wd-grab" />
        <h3>{task ? "Modifica task" : "Nuovo task"}</h3>
        <div className="wd-field" style={{ marginTop: 14 }}><label>Cosa fare</label>
          <input className="wd-input" value={f.title} placeholder="Es. Coordinamento ingresso sposa" onChange={(e) => up("title", e.target.value)} /></div>
        <div className="wd-2">
          <div className="wd-field"><label>Orario</label>
            <input className="wd-input wd-mono" type="time" value={f.time} onChange={(e) => up("time", e.target.value)} /></div>
          <div className="wd-field"><label>Fase</label>
            <select className="wd-select" value={f.phase} onChange={(e) => up("phase", e.target.value)}>
              {PHASES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select></div>
        </div>
        <div className="wd-field"><label>Assegnato a</label>
          <select className="wd-select" value={f.assignee} onChange={(e) => up("assignee", e.target.value)}>
            {members.map((m) => <option key={m.id} value={m.name}>{m.name} — {m.role}</option>)}
            <option value="Team">Tutto il team</option>
          </select></div>
        <div className="wd-field"><label>Priorità</label>
          <div className="wd-toggle">
            <button className={f.priority === "normal" ? "on" : ""} onClick={() => up("priority", "normal")}>Normale</button>
            <button className={f.priority === "critical" ? "on" : ""} onClick={() => up("priority", "critical")}>Critico</button>
          </div></div>
        <div className="wd-field"><label>Nota (opzionale)</label>
          <textarea className="wd-ta" value={f.note} placeholder="Dettagli, chi coordinare…" onChange={(e) => up("note", e.target.value)} /></div>
        <button className="wd-btn claret" disabled={!f.title.trim()} style={{ opacity: f.title.trim() ? 1 : .5, marginTop: 4 }} onClick={() => onSave(f)}>
          {task ? "Salva modifiche" : "Aggiungi alla scaletta"}</button>
        {task && <button className="wd-btn danger" style={{ marginTop: 9 }} onClick={() => onDelete(f.id)}>Elimina task</button>}
      </div>
    </div>
  );
}

function Setup({ board, weddingId, members, onNewTask, onEditTask, onExit, refetch }) {
  const { wedding, tasks, contacts } = board;
  const commit = (fn) => async (...a) => { try { await fn(...a); } catch (e) { alert(e.message); } refetch(); };

  const saveWedding = commit((field, val) => api.updateWedding(wedding.id, { [field]: val }));
  const addMember = commit(() => api.addMember(weddingId, { name: "Nuovo", role: "Assistente", color: PALETTE[members.length % PALETTE.length] }));
  const saveMember = commit((id, field, val) => api.updateMember(id, { [field]: val }));
  const delMember = commit((id) => api.deleteMember(id));
  const addVendor = commit(() => api.addVendor(weddingId));
  const saveVendor = commit((id, field, val) => api.updateVendor(id, { [field]: val }));
  const delVendor = commit((id) => api.deleteVendor(id));

  return (
    <>
      <div className="wd-head"><div className="wd-couple wd-serif" style={{ fontSize: 22 }}>Setup</div>
        <div className="wd-meta"><span>Prepara la board prima del giorno</span></div></div>
      <div className="wd-pad">
        <div className="wd-sec">Evento</div>
        <div className="wd-field"><label>Sposi</label>
          <input className="wd-input" defaultValue={wedding.couple} onBlur={(e) => saveWedding("couple", e.target.value)} /></div>
        <div className="wd-2">
          <div className="wd-field"><label>Data</label>
            <input className="wd-input" type="date" defaultValue={wedding.date || ""} onBlur={(e) => saveWedding("date", e.target.value)} /></div>
          <div className="wd-field"><label>Location</label>
            <input className="wd-input" defaultValue={wedding.venue || ""} onBlur={(e) => saveWedding("venue", e.target.value)} /></div>
        </div>

        <div className="wd-sec">Task ({tasks.length})</div>
        <button className="wd-add" onClick={onNewTask}>{Ico.plus} Nuovo task</button>
        <div style={{ marginTop: 10 }}>
          {[...tasks].sort((a, b) => phaseIndex(a.phase) - phaseIndex(b.phase) || toMin(a.time) - toMin(b.time)).map((t) => (
            <div key={t.id} className="wd-listrow" style={{ cursor: "pointer" }} onClick={() => onEditTask(t)}>
              <span className="wd-mono" style={{ fontSize: 12, color: "var(--muted)", width: 40 }}>{t.time}</span>
              <span style={{ fontSize: 14, flex: 1 }}>{t.title}</span>
              <span className="wd-who" style={{ fontSize: 11 }}>{t.assignee}</span>
            </div>
          ))}
        </div>

        <div className="wd-sec">Team ({members.length})</div>
        {members.map((m) => (
          <div key={m.id} className="wd-listrow">
            <div className="wd-av" style={{ width: 30, height: 30, flex: "0 0 30px", fontSize: 13, background: m.color }}>{m.name[0]}</div>
            <input className="wd-input" style={{ padding: "7px 9px", fontSize: 14, flex: 1 }} defaultValue={m.name} onBlur={(e) => saveMember(m.id, "name", e.target.value)} />
            <input className="wd-input" style={{ padding: "7px 9px", fontSize: 13, flex: 1 }} defaultValue={m.role} onBlur={(e) => saveMember(m.id, "role", e.target.value)} />
            <button className="wd-del" onClick={() => delMember(m.id)}>×</button>
          </div>
        ))}
        <button className="wd-add" onClick={addMember}>{Ico.plus} Aggiungi membro</button>

        <div className="wd-sec">Fornitori ({contacts.length})</div>
        {contacts.map((c) => (
          <div key={c.id} className="wd-listrow" style={{ flexWrap: "wrap" }}>
            <input className="wd-input" style={{ padding: "7px 9px", fontSize: 13, flex: "1 1 40%" }} defaultValue={c.role} placeholder="Ruolo" onBlur={(e) => saveVendor(c.id, "role", e.target.value)} />
            <input className="wd-input" style={{ padding: "7px 9px", fontSize: 13, flex: "1 1 40%" }} defaultValue={c.name} placeholder="Nome" onBlur={(e) => saveVendor(c.id, "name", e.target.value)} />
            <input className="wd-input wd-mono" style={{ padding: "7px 9px", fontSize: 13, flex: "1 1 100%" }} defaultValue={c.phone} placeholder="+39 …" onBlur={(e) => saveVendor(c.id, "phone", e.target.value)} />
            <button className="wd-del" onClick={() => delVendor(c.id)}>×</button>
          </div>
        ))}
        <button className="wd-add" onClick={addVendor}>{Ico.plus} Aggiungi fornitore</button>

        <div className="wd-sec">Azioni</div>
        <button className="wd-btn ghost sm" style={{ marginBottom: 9 }} onClick={onExit}>Cambia matrimonio</button>
        <button className="wd-btn danger sm" onClick={() => supabase.auth.signOut()}>Esci</button>
        <div style={{ height: 20 }} />
      </div>
    </>
  );
}


