"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowRight, ArrowUpRight, BatteryCharging, Bell, ChevronDown, ChevronLeft, ChevronRight, Cpu, Crosshair, Gauge, Map as MapIcon, MapPin, Search, Settings2, Sparkles, Zap } from "lucide-react";
import { corridors, expansionSites, initialEvents, operators, relocationSites, stations, type Station } from "@/data/thailandNetwork";

const NetworkMap = dynamic(() => import("@/components/NetworkMap"), { ssr: false, loading: () => <div className="map-loading"><span className="pulse-dot"/> Loading Bangkok network…</div> });

type LayerKey = "heat" | "flow" | "new" | "move";
const layerNames: Record<LayerKey,string> = { heat:"Demand heat", flow:"Driver flows", new:"New sites", move:"Relocations" };

export default function CommandCenter() {
  const [operator, setOperator] = useState(operators[0]);
  const [layers, setLayers] = useState<Record<LayerKey,boolean>>({heat:true,flow:true,new:true,move:true});
  const [selected, setSelected] = useState<Station | null>(stations[0]);
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All sites");
  const [simulating, setSimulating] = useState(false);
  const [tick, setTick] = useState(0);
  const [events, setEvents] = useState(initialEvents);
  const [toast, setToast] = useState("");
  const [showAi, setShowAi] = useState(true);
  const visibleStations = useMemo(() => stations.filter(s => (operator.name === "Custom Operator" || s.operator === operator.name) && (!query || `${s.name} ${s.district} ${s.id}`.toLowerCase().includes(query.toLowerCase())) && (activeFilter === "All sites" || (activeFilter === "Needs attention" ? s.status !== "online" || s.utilization >= 85 : s.status === "online"))), [operator, query, activeFilter]);
  const liveUtil = selected ? Math.max(8, Math.min(99, selected.utilization + (tick % 3) - 1 - (simulating && selected.utilization > 80 ? 14 : 0))) : 0;

  useEffect(() => { const timer = window.setInterval(() => setTick(v => v + 1), 4800); return () => window.clearInterval(timer); }, []);
  useEffect(() => { if (tick === 0) return; setEvents(e => [e[2], e[0], e[1]]); }, [tick]);
  useEffect(() => { const match = stations.find(s => operator.name === "Custom Operator" || s.operator === operator.name); setSelected(match || null); }, [operator.name]);
  useEffect(() => { if (!simulating) return; const timer = window.setInterval(() => { setTick(v => v + 1); setEvents(e => ["Peak-load reroute balanced 4 sessions across 3 nearby hubs", "Live forecast updated: queue time reduced by 11 min", "Smart charging window recalculated for Sukhumvit"] .slice(tick % 3).concat(e).slice(0,3)); }, 2400); return () => window.clearInterval(timer); }, [simulating, tick]);
  useEffect(() => { if (!toast) return; const t = window.setTimeout(() => setToast(""), 2600); return () => window.clearTimeout(t); }, [toast]);
  const toggle = (key: LayerKey) => setLayers(v => ({...v,[key]:!v[key]}));
  const runSimulation = () => { if (!selected || selected.utilization <= 80) { setToast("No reroute needed below the 80% peak threshold"); return; } setSimulating(true); setToast("AI peak-load simulation started"); setEvents(["Model redistributed 4 sessions to nearby hubs…", ...events].slice(0,3)); window.setTimeout(() => setSimulating(false), 10000); };

  return <main className="app-shell" style={{"--accent":operator.color,"--accent-soft":operator.tint} as React.CSSProperties}>
    <aside className="sidebar">
      <div className="brand-lockup"><div className="brand-mark"><Zap size={19} fill="white"/></div><div><strong>gridpulse<span>TH</span></strong><small>NETWORK INTELLIGENCE</small></div></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav"><a className="nav-link" href="/"><Gauge size={17}/> Overview</a><a className="nav-link active" href="/"><MapIcon size={17}/> Network map <span className="nav-count">12</span></a><a className="nav-link" href="/driver"><BatteryCharging size={17}/> Driver preview <span className="nav-new">NEW</span></a><a className="nav-link" href="#insights"><Activity size={17}/> Insights</a></nav>
      <div className="workspace-label network-label">YOUR NETWORK <button title="Network settings"><Settings2 size={14}/></button></div>
      <div className="operator-mini"><span className="operator-avatar">{operator.short}</span><span><b>{operator.name}</b><small>{operator.stations}</small></span><span className="online-mini"/></div>
      <div className="sidebar-bottom"><div className="ai-mini"><span className="ai-mini-icon"><Sparkles size={15}/></span><div><b>Pulse AI</b><small><i/> Systems operational</small></div><ChevronRight size={15}/></div><div className="user-profile"><div className="user-avatar">TA</div><div><b>Team Admin</b><small>Network operator</small></div><ChevronDown size={15}/></div></div>
    </aside>

    <section className="main-area">
      <header className="topbar"><div className="breadcrumb"><button className="collapse-sidebar"><ChevronLeft size={16}/></button><span>Network</span><ChevronRight size={14}/><b>Bangkok command center</b></div><div className="top-actions"><div className="live-status"><span className="pulse-dot"/> Live network <span className="live-divider"/> Updated just now</div><button className="icon-button" title="Notifications" onClick={() => setToast("You're all caught up") }><Bell size={17}/><i/></button><div className="profile-dot">TA</div></div></header>
      <div className="content-wrap">
        <div className="page-heading"><div><div className="eyebrow"><span className="crumb-dot"/> THAILAND · CENTRAL REGION</div><h1>Network command center</h1><p>Bangkok and eastern corridor · {operator.stations} · <span className="updated"><span className="tiny-pulse"/> AI insights updating live</span></p></div><div className="heading-actions"><button className="button button-secondary" onClick={() => setShowAi(v => !v)}><Sparkles size={15}/> {showAi ? "AI insights on" : "AI insights off"}</button><button className="button button-primary" onClick={() => { setLayers(v => ({...v,new:true})); setToast("Showing recommended expansion sites"); }}><MapPin size={15}/> Explore sites</button></div></div>
        <div className="kpi-grid">
          <article className="kpi-card"><div className="kpi-top"><span>Network utilization lift</span><span className="kpi-icon blue"><Activity size={15}/></span></div><div className="kpi-value">+24.8% <span className="trend"><ArrowUpRight size={13}/> 4.2%</span></div><div className="kpi-foot">vs. last 30 days <span className="sparkline blue-spark">▁▃▂▅▄▆▅█</span></div></article>
          <article className="kpi-card"><div className="kpi-top"><span>Driver adoption & retention</span><span className="kpi-icon violet"><ArrowRight size={15}/></span></div><div className="kpi-value">+18.2% <span className="trend"><ArrowUpRight size={13}/> 2.6%</span></div><div className="kpi-foot">returning drivers <span className="sparkline violet-spark">▂▃▃▅▄▆▅▇</span></div></article>
          <article className="kpi-card"><div className="kpi-top"><span>Charged bay availability</span><span className="kpi-icon green"><BatteryCharging size={15}/></span></div><div className="kpi-value">{(96.4 + Math.sin(tick) * .15).toFixed(1)}<small>%</small> <span className="trend"><span className="trend-dot"/> Healthy</span></div><div className="kpi-foot">326 of 338 bays ready <span className="sparkline green-spark">▃▄▃▆▅▇▆█</span></div></article>
          <article className="kpi-card"><div className="kpi-top"><span>Recommended site moves</span><span className="kpi-icon amber"><MapPin size={15}/></span></div><div className="kpi-value">6 <small className="moves-text">site actions</small></div><div className="kpi-foot"><span className="move-new">4 new sites</span><span>·</span><span className="move-relocate">2 relocations</span><span className="co2-pill">↓ 128 t CO₂</span></div></article>
        </div>

        <div className="map-toolbar"><div className="map-title"><span className="map-title-icon"><MapIcon size={17}/></span><div><b>Live network map</b><small><span className="tiny-pulse"/> AI demand model · refreshed {tick % 2 ? "just now" : "4 sec ago"}</small></div></div><div className="map-controls"><label className="operator-select"><span className="operator-avatar tiny" style={{background:operator.color}}>{operator.short}</span><select aria-label="Select operator" value={operator.name} onChange={e => setOperator(operators.find(o => o.name === e.target.value) || operators[0])}>{operators.map(o => <option key={o.name}>{o.name}</option>)}</select><ChevronDown size={13}/></label><button className="map-control-btn" onClick={() => setToast("Map centered on Bangkok")} title="Recenter map"><Crosshair size={15}/></button></div></div>

        <div className="map-and-list">
          <aside className="station-list-panel"><div className="list-header"><div><b>Stations</b><span className="station-total">{visibleStations.length}</span></div><button className="more-button" title="Station options"><Settings2 size={15}/></button></div><div className="station-search"><Search size={15}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search stations…"/><kbd>⌘ K</kbd></div><div className="filter-row"><button className={activeFilter === "All sites" ? "filter-chip selected" : "filter-chip"} onClick={() => setActiveFilter("All sites")}>All sites</button><button className={activeFilter === "Needs attention" ? "filter-chip selected" : "filter-chip"} onClick={() => setActiveFilter("Needs attention")}>Needs attention <span>3</span></button></div><div className="station-list">{visibleStations.map(s => <button key={s.id} className={`station-row ${selected?.id === s.id ? "chosen" : ""}`} onClick={() => setSelected(s)}><span className={`status-indicator ${s.status}`}/><span className="station-row-main"><b>{s.name}</b><small>{s.district} <span>·</span> {s.id}</small></span><span className="station-row-stat"><b>{s.utilization}%</b><small>{s.available}/{s.bays} free</small></span></button>)}{visibleStations.length === 0 && <div className="empty-search">No stations match that search.</div>}</div><div className="list-footer"><span><i className="status-indicator online"/> Online</span><span><i className="status-indicator busy"/> High demand</span><span><i className="status-indicator offline"/> Offline</span></div></aside>

          <div className="map-stage"><NetworkMap stations={visibleStations} selected={selected} onSelect={setSelected} layers={layers} operatorColor={operator.color} corridors={corridors} expansionSites={expansionSites} relocationSites={relocationSites}/>
            <div className="map-layer-pills">{(Object.keys(layerNames) as LayerKey[]).map(key => <button key={key} className={layers[key] ? `layer-pill on layer-${key}` : "layer-pill"} onClick={() => toggle(key)}><span className="layer-mark"/>{layerNames[key]}</button>)}</div>
            <div className="map-zoom"><button onClick={() => setToast("Zoom in")} aria-label="Zoom in">+</button><button onClick={() => setToast("Zoom out")} aria-label="Zoom out">−</button></div>
            {showAi && <div className="map-ai-card"><div className="ai-card-heading"><span className="ai-orb"><Sparkles size={14}/></span><div><b>Pulse AI</b><small><span className="tiny-pulse"/> Analyzing live demand</small></div><button onClick={() => setShowAi(false)} aria-label="Close AI insights">×</button></div><div className="ai-insight"><span className="insight-icon"><ArrowUpRight size={14}/></span><div><b>Sukhumvit demand rising</b><small>+18% in the last 12 minutes</small></div></div><div className="ai-insight"><span className="insight-icon green-insight"><Cpu size={13}/></span><div><b>{expansionSites.length} expansion opportunities</b><small>Best payback: {expansionSites[0].payback}</small></div></div><div className="ai-card-footer"><span className="pulse-bars"><i/><i/><i/><i/><i/></span> Model confidence <b>94%</b></div></div>}
            {selected && <div className="station-detail-card"><div className="detail-top"><div className="detail-station-icon"><Zap size={16}/></div><div className="detail-heading"><div><b>{selected.name}</b><button onClick={() => setSelected(null)} aria-label="Close station detail">×</button></div><small>{selected.district} · {selected.id}</small></div></div><div className="detail-status"><span className={`status-badge ${selected.status}`}><i/> {selected.status === "online" ? "Online" : selected.status === "busy" ? "High demand" : "Offline"}</span><span className="detail-updated"><span className="tiny-pulse"/> Live telemetry</span></div><div className="detail-metrics"><div><small>Utilization</small><b>{liveUtil}%</b><div className="meter"><i style={{width:`${liveUtil}%`,background:liveUtil > 80 ? "#f59e0b" : operator.color}}/></div></div><div><small>Available bays</small><b>{selected.available}<span> / {selected.bays}</span></b></div><div><small>Rate</small><b>{selected.rate ? `฿${selected.rate.toFixed(1)}` : "Swap"}<span>{selected.rate ? "/kWh" : " packs"}</span></b></div></div><div className="detail-footer"><span><span className="connector-dot"/> {selected.power}</span><button onClick={runSimulation} disabled={simulating} className={simulating ? "simulate-button running" : "simulate-button"}>{simulating ? <><span className="tiny-pulse"/> Optimizing…</> : <><Sparkles size={13}/> Simulate smart reroute</>}</button></div></div>}
          </div>
        </div>
        <div className="below-map-row"><div className="ai-activity-line"><span className="activity-icon"><Sparkles size={14}/></span><b>AI activity</b><span className="activity-separator"/><span className="activity-message">{events[0]}</span><span className="activity-time"><span className="tiny-pulse"/> live</span></div><a className="driver-link" href="/driver">Open driver experience <ArrowRight size={14}/></a></div>
      </div>
    </section>
    {toast && <div className="toast"><span className="toast-check">✓</span>{toast}</div>}
  </main>;
}
