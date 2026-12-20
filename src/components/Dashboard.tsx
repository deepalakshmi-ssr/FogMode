"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowDownUp, ArrowRight, Bell, CalendarClock, Check, ChevronDown, CircleAlert, Clock3, CloudFog, Compass, Gauge, GitBranch, Plus, RefreshCw, Route, ShieldCheck, Signal, Sparkles, Trash2, TrainFront, X } from "lucide-react";
import type { Journey } from "@/lib/types";
import { getAlternatives } from "@/lib/alternatives";

const initialForm = { name:"", origin:"", destination:"", firstTrain:"", secondTrain:"", arrivalTime:"", departureTime:"", bufferMinutes:30 };
const fmt = (value: string) => new Date(value).toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" });
const riskText = (risk: string) => risk === "HIGH" ? "High risk" : risk === "MEDIUM" ? "Moderate risk" : "Low risk";

export default function Dashboard() {
  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/journeys", { cache:"no-store" });
      if (!response.ok) throw new Error("Unable to load journeys");
      const data: Journey[] = await response.json();
      setJourneys(data);
      setSelected((current) => data.some((j) => j.id === current) ? current : data[0]?.id ?? "");
    } catch { setError("Could not connect to the local app database. Restart the development server and try again."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  const active = journeys.find((j) => j.id === selected) ?? journeys[0];
  const alternatives = useMemo(() => active ? getAlternatives(active.risk, active.origin, active.destination) : [], [active]);
  const highCount = journeys.filter((j) => j.risk === "HIGH").length;
  const averageBuffer = journeys.length ? Math.round(journeys.reduce((sum, j) => sum + j.bufferMinutes - j.delayMinutes, 0) / journeys.length) : 0;

  async function addJourney(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/journeys", { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create journey");
      setForm(initialForm); setShowForm(false); setNotice("Journey added to monitoring."); await load(); setSelected(data.id);
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  async function simulate(id: string, delay: number) {
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/journeys/${id}/simulate`, { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify({ delayMinutes:delay }) });
      if (!response.ok) throw new Error("Could not update simulation");
      const updated: Journey = await response.json();
      setJourneys((current) => current.map((j) => j.id === id ? updated : j));
      setNotice(`Simulation updated: ${delay} minute delay.`);
    } catch { setError("Unable to update the delay simulation."); }
    finally { setBusy(false); }
  }
  async function remove(id: string) {
    if (!window.confirm("Remove this journey from your dashboard?")) return;
    await fetch(`/api/journeys/${id}`, { method:"DELETE" }); await load();
  }
  const riskColor = (risk: string) => risk === "HIGH" ? "text-rose-600 bg-rose-50" : risk === "MEDIUM" ? "text-amber-700 bg-amber-50" : "text-emerald-700 bg-emerald-50";

  return <main className="min-h-screen">
    <header className="border-b border-slate-200/70 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 lg:px-10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200"><CloudFog size={22}/></div>
          <div><div className="text-lg font-black tracking-tight">fog<span className="text-indigo-600">mode</span></div><div className="text-[10px] font-bold uppercase tracking-[.2em] text-slate-400">Journey protection system</div></div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 sm:flex"><span className="h-2 w-2 rounded-full bg-emerald-500"/> Demo monitoring active</div>
          <button onClick={() => { setShowForm(true); setError(""); }} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"><Plus size={17}/> Add journey</button>
        </div>
      </div>
    </header>

    <div className="mx-auto max-w-[1440px] px-5 py-8 lg:px-10">
      <section className="mb-8 grid gap-6 lg:grid-cols-[1.5fr_.8fr]">
        <div className="relative overflow-hidden rounded-[28px] bg-[#111a32] p-7 text-white shadow-soft sm:p-9">
          <div className="absolute -right-10 -top-20 h-72 w-72 rounded-full border border-white/10"/><div className="absolute -right-2 -top-12 h-56 w-56 rounded-full border border-white/10"/>
          <div className="relative z-10 max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.16em] text-indigo-200"><Sparkles size={13}/> Travel with a plan B</div>
            <h1 className="max-w-xl text-3xl font-black leading-tight tracking-tight sm:text-[42px]">Your connection.<br/><span className="text-indigo-300">Under control.</span></h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-slate-300">Fog Mode watches the gap between your trains, estimates connection risk, and helps you decide what to do next.</p>
            <div className="mt-7 flex flex-wrap items-center gap-3"><button onClick={() => active && document.getElementById("journey-details")?.scrollIntoView({ behavior:"smooth" })} className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-indigo-50">View journey insights <ArrowRight className="ml-2 inline" size={16}/></button><span className="text-xs text-slate-400">Built for uncertain journeys</span></div>
          </div>
          <div className="absolute bottom-0 right-5 hidden h-44 w-64 items-end justify-center gap-3 opacity-30 md:flex"><div className="h-24 w-12 rounded-t-lg bg-indigo-300"/><div className="h-36 w-12 rounded-t-lg bg-sky-300"/><div className="h-28 w-12 rounded-t-lg bg-violet-300"/><div className="h-40 w-12 rounded-t-lg bg-indigo-200"/></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Metric icon={<Route size={18}/>} label="Journeys tracked" value={String(journeys.length).padStart(2,"0")} hint="In your dashboard" tone="indigo"/>
          <Metric icon={<CircleAlert size={18}/>} label="High risk" value={String(highCount).padStart(2,"0")} hint="Need attention" tone="rose"/>
          <Metric icon={<Clock3 size={18}/>} label="Avg. buffer left" value={`${averageBuffer}m`} hint="After estimated delay" tone="amber"/>
          <Metric icon={<ShieldCheck size={18}/>} label="Protection status" value="ON" hint="Risk engine ready" tone="green"/>
        </div>
      </section>

      {notice && <div className="mb-4 flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"><span className="flex items-center gap-2"><Check size={16}/>{notice}</span><button onClick={() => setNotice("")}><X size={16}/></button></div>}
      {error && <div className="mb-4 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

      <div className="mb-4 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-indigo-600">Live workspace</p><h2 className="mt-1 text-2xl font-black tracking-tight">Journey overview</h2></div><button onClick={() => void load()} className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-slate-500 hover:bg-white"><RefreshCw size={14}/> Refresh</button></div>

      <div className="grid items-start gap-6 xl:grid-cols-[.92fr_1.45fr]">
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft">
          <div className="mb-4 flex items-center justify-between"><h3 className="font-extrabold">Your journeys</h3><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-500">{journeys.length} TOTAL</span></div>
          {loading ? <div className="space-y-3">{[1,2].map(n=><div key={n} className="h-24 animate-pulse rounded-2xl bg-slate-100"/>)}</div> : journeys.length === 0 ? <div className="rounded-2xl bg-slate-50 p-6 text-center"><TrainFront className="mx-auto text-slate-300" size={30}/><p className="mt-2 text-sm font-bold">No journeys yet</p><p className="mt-1 text-xs text-slate-500">Add a journey to start monitoring.</p></div> : <div className="space-y-2">{journeys.map(j=><button key={j.id} onClick={()=>setSelected(j.id)} className={`w-full rounded-2xl border p-4 text-left transition ${active?.id===j.id?"border-indigo-200 bg-indigo-50/70 shadow-sm":"border-transparent bg-slate-50 hover:border-slate-200 hover:bg-white"}`}>
            <div className="flex items-center justify-between gap-2"><span className="truncate text-sm font-extrabold">{j.name}</span><span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-extrabold ${riskColor(j.risk)}`}>{riskText(j.risk)}</span></div>
            <div className="mt-3 flex items-center gap-2 text-xs text-slate-500"><span className="max-w-[42%] truncate">{j.origin}</span><ArrowRight size={13}/><span className="max-w-[42%] truncate">{j.destination}</span></div>
            <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-slate-400"><span>{j.firstTrain} → {j.secondTrain}</span><span>{j.bufferMinutes-j.delayMinutes}m left</span></div>
          </button>)}</div>}
          <button onClick={()=>setShowForm(true)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-indigo-200 py-3 text-xs font-bold text-indigo-600 hover:bg-indigo-50"><Plus size={15}/> Add another journey</button>
        </section>

        <section id="journey-details" className="space-y-5">
          {active ? <>
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.15em] text-slate-400"><TrainFront size={15}/> Connection analysis</div><h3 className="mt-2 text-xl font-black">{active.name}</h3><p className="mt-1 text-xs text-slate-500">Updated {fmt(active.updatedAt)}</p></div><button onClick={()=>void remove(active.id)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" title="Remove journey"><Trash2 size={16}/></button></div>
              <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl bg-slate-50 p-4 sm:p-5">
                <div><div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Train 01</div><div className="mt-1 text-sm font-extrabold">{active.firstTrain}</div><div className="mt-2 text-xl font-black">{active.arrivalTime}</div><div className="mt-1 truncate text-xs text-slate-500">{active.origin}</div></div>
                <div className="flex flex-col items-center gap-1 text-indigo-500"><ArrowDownUp size={18}/><span className="whitespace-nowrap text-[10px] font-bold">{active.bufferMinutes}m buffer</span></div>
                <div className="text-right"><div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Train 02</div><div className="mt-1 text-sm font-extrabold">{active.secondTrain}</div><div className="mt-2 text-xl font-black">{active.departureTime}</div><div className="mt-1 truncate text-xs text-slate-500">{active.destination}</div></div>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_1.1fr]">
                <div className="rounded-2xl border border-slate-100 p-4"><div className="flex items-center justify-between"><span className="text-xs font-bold text-slate-500">Connection risk</span><Gauge size={16} className="text-slate-400"/></div><div className="mt-2 flex items-end gap-2"><span className="text-3xl font-black">{active.riskScore}</span><span className="mb-1 text-xs text-slate-400">/ 100</span><span className={`mb-1 ml-auto rounded-full px-2 py-1 text-[10px] font-extrabold ${riskColor(active.risk)}`}>{riskText(active.risk)}</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${active.risk==="HIGH"?"bg-rose-500":active.risk==="MEDIUM"?"bg-amber-400":"bg-emerald-500"}`} style={{width:`${active.riskScore}%`}}/></div><p className="mt-2 text-[11px] leading-5 text-slate-500">Estimated score based on the remaining transfer buffer. Higher means more risk.</p></div>
                <div className="rounded-2xl border border-slate-100 p-4"><div className="flex items-center justify-between"><span className="text-xs font-bold text-slate-500">Delay simulator</span><Activity size={16} className="text-slate-400"/></div><div className="mt-2 text-2xl font-black">{active.delayMinutes}<span className="ml-1 text-xs font-semibold text-slate-400">min delay</span></div><div className="mt-3 flex flex-wrap gap-2">{[0,10,20,35,50].map(v=><button disabled={busy} key={v} onClick={()=>void simulate(active.id,v)} className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${active.delayMinutes===v?"border-indigo-600 bg-indigo-600 text-white":"border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600"}`}>{v}m</button>)}</div><p className="mt-2 text-[11px] text-slate-500">Try a delay to see how your connection risk changes.</p></div>
              </div>
            </div>
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6"><div className="flex items-center justify-between"><div><div className="text-xs font-bold uppercase tracking-[.15em] text-indigo-600">Suggested next steps</div><h3 className="mt-1 text-lg font-black">Your plan B</h3></div><Compass className="text-indigo-500" size={21}/></div><div className="mt-4 grid gap-3 md:grid-cols-2">{alternatives.map((a,i)=><div key={a.title} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"><div className="flex items-center justify-between"><span className="text-[10px] font-extrabold tracking-wider text-indigo-600">{a.tag}</span><span className="text-xs text-slate-300">0{i+1}</span></div><div className="mt-2 text-sm font-extrabold">{a.title}</div><p className="mt-1 text-xs leading-5 text-slate-500">{a.detail}</p></div>)}</div><p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-amber-700"><CircleAlert size={14} className="mt-0.5 shrink-0"/> Suggestions are planning prompts, not confirmed train availability. Verify changes with the railway operator before acting.</p></div>
          </> : <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center"><TrainFront className="mx-auto text-slate-300" size={35}/><h3 className="mt-3 font-extrabold">Choose a journey</h3><p className="mt-1 text-sm text-slate-500">Select one from the list or add a new journey.</p></div>}
        </section>
      </div>

      <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-5 text-[11px] text-slate-400"><span>© 2026 Fog Mode · Intelligent Journey Protection System</span><span className="flex items-center gap-2"><Signal size={13}/> Demo data · Not connected to live railway systems</span></footer>
    </div>

    {showForm && <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-sm"><div className="my-6 w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8"><div className="flex items-start justify-between"><div><div className="text-xs font-bold uppercase tracking-[.15em] text-indigo-600">New monitoring setup</div><h2 className="mt-1 text-2xl font-black">Add a journey</h2><p className="mt-1 text-sm text-slate-500">Enter the two train legs and your transfer window.</p></div><button onClick={()=>setShowForm(false)} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100"><X size={18}/></button></div>
      <form onSubmit={addJourney} className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field label="Journey name" full><input required minLength={2} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Chennai to Coimbatore"/></Field>
        <Field label="Origin"><input required value={form.origin} onChange={e=>setForm({...form,origin:e.target.value})} placeholder="Starting station"/></Field>
        <Field label="Destination"><input required value={form.destination} onChange={e=>setForm({...form,destination:e.target.value})} placeholder="Final station"/></Field>
        <Field label="First train"><input required value={form.firstTrain} onChange={e=>setForm({...form,firstTrain:e.target.value})} placeholder="Train name"/></Field>
        <Field label="Connecting train"><input required value={form.secondTrain} onChange={e=>setForm({...form,secondTrain:e.target.value})} placeholder="Train name"/></Field>
        <Field label="First train arrival"><input required type="time" value={form.arrivalTime} onChange={e=>setForm({...form,arrivalTime:e.target.value})}/></Field>
        <Field label="Next train departure"><input required type="time" value={form.departureTime} onChange={e=>setForm({...form,departureTime:e.target.value})}/></Field>
        <Field label="Transfer buffer (minutes)"><input required type="number" min="1" max="300" value={form.bufferMinutes} onChange={e=>setForm({...form,bufferMinutes:Number(e.target.value)})}/></Field>
        <div className="flex items-center justify-end gap-2 pt-2 sm:col-span-2"><button type="button" onClick={()=>setShowForm(false)} className="rounded-xl px-4 py-2.5 text-sm font-bold text-slate-500 hover:bg-slate-100">Cancel</button><button disabled={busy} className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50">{busy?"Saving...":"Start monitoring"}</button></div>
      </form></div></div>}
  </main>;
}

function Metric({icon,label,value,hint,tone}:{icon:React.ReactNode;label:string;value:string;hint:string;tone:string}) {
  const tones:Record<string,string> = {indigo:"bg-indigo-50 text-indigo-600",rose:"bg-rose-50 text-rose-600",amber:"bg-amber-50 text-amber-600",green:"bg-emerald-50 text-emerald-600"};
  return <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-soft sm:p-5"><div className={`flex h-9 w-9 items-center justify-center rounded-xl ${tones[tone]}`}>{icon}</div><div className="mt-4 text-[11px] font-bold text-slate-400">{label}</div><div className="mt-1 text-2xl font-black tracking-tight">{value}</div><div className="mt-1 text-[10px] text-slate-400">{hint}</div></div>;
}
function Field({label,children,full=false}:{label:string;children:React.ReactNode;full?:boolean}) {
  return <label className={`block ${full?"sm:col-span-2":""}`}><span className="mb-1.5 block text-xs font-bold text-slate-600">{label}</span><div className="[&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-slate-200 [&_input]:bg-slate-50 [&_input]:px-3 [&_input]:py-2.5 [&_input]:text-sm [&_input]:outline-none [&_input]:transition [&_input]:focus:border-indigo-400 [&_input]:focus:bg-white [&_input]:focus:ring-4 [&_input]:focus:ring-indigo-100">{children}</div></label>;
}
