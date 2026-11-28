"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowRight, ArrowUpRight, BatteryCharging, Bell, ChevronDown, ChevronLeft, ChevronRight, Cpu, Crosshair, Gauge, Map as MapIcon, MapPin, Search, Settings2, Sparkles, Zap } from "lucide-react";
import { corridors, demoUtilization, expansionSites, initialEvents, operators, relocationSites, stations, type Station } from "@/data/thailandNetwork";

const NetworkMap = dynamic(() => import("@/components/NetworkMap"), { ssr: false, loading: () => <div className="map-loading"><span className="pulse-dot"/> Loading Bangkok network…</div> });

type LayerKey = "heat" | "flow" | "new" | "move";
const layerNames: Record<LayerKey,string> = { heat:"Live heatmap", flow:"Driver flows", new:"New sites", move:"Relocations" };
const needsAttention = (station: Station, tick: number) => station.status === "offline" || demoUtilization(station, tick) >= 85;
const providerDemoMetrics: Record<string, { utilizationLift: number; utilizationTrend: number; adoptionRetention: number; adoptionTrend: number; availability: number; readyBays: number; totalBays: number; newSites: number; relocations: number }> = {
  "PEA VOLTA": { utilizationLift:24.8, utilizationTrend:4.2, adoptionRetention:18.2, adoptionTrend:2.6, availability:96.4, readyBays:326, totalBays:338, newSites:4, relocations:2 },
  "EV Station PluZ": { utilizationLift:17.6, utilizationTrend:3.1, adoptionRetention:14.7, adoptionTrend:1.8, availability:94.8, readyBays:205, totalBays:216, newSites:2, relocations:1 },
  "EA Anywhere": { utilizationLift:21.3, utilizationTrend:3.8, adoptionRetention:20.4, adoptionTrend:3.2, availability:97.1, readyBays:138, totalBays:142, newSites:2, relocations:2 },
  "Custom Operator": { utilizationLift:19.5, utilizationTrend:3.5, adoptionRetention:16.8, adoptionTrend:2.1, availability:96.0, readyBays:82, totalBays:86, newSites:3, relocations:2 },
};

function MiniLine({ values, color, label }: { values: number[]; color: string; label: string }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const spread = max - min || 1;
  const points = values.map((value, index) => `${2 + index * 9.7},${19 - ((value - min) / spread) * 15}`).join(" ");
  return <svg className="kpi-mini-chart" viewBox="0 0 72 22" role="img" aria-label={label}><path d="M1 20.5H71" className="mini-chart-baseline"/><polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="69.9" cy={points.split(" ").at(-1)?.split(",")[1]} r="2" fill={color}/></svg>;
}

function MiniBars({ values, color, label }: { values: number[]; color: string; label: string }) {
  const max = Math.max(1, ...values);
  return <svg className="kpi-mini-chart" viewBox="0 0 72 22" role="img" aria-label={label}>
    <path d="M1 20.5H71" className="mini-chart-baseline"/>
    {values.map((value, index) => {
      const height = value === 0 ? 0 : Math.max(2, value / max * 17);
      return <rect key={index} x={3 + index * 9.4} y={20 - height} width="5" height={height} rx="2" fill={color} opacity={.5 + index * .07}/>;
    })}
  </svg>;
}

function MiniProgress({ value, color, label }: { value: number; color: string; label: string }) {
  return <div className="kpi-mini-progress" role="img" aria-label={label}><i style={{width:`${Math.max(0, Math.min(100, value))}%`,background:color}}/></div>;
}

export default function CommandCenter() {
  const [operator, setOperator] = useState(operators[0]);
  const [layers, setLayers] = useState<Record<LayerKey,boolean>>({heat:true,flow:true,new:true,move:true});
  const [recommendationsOnly, setRecommendationsOnly] = useState(false);
  const [siteExploreRequest, setSiteExploreRequest] = useState(0);
  const [selected, setSelected] = useState<Station | null>(stations[0]);
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All sites");
  const [simulating, setSimulating] = useState(false);
  const [tick, setTick] = useState(0);
  const [events, setEvents] = useState(initialEvents);
  const [toast, setToast] = useState("");
  const [showAi, setShowAi] = useState(true);
  const demoMetrics = providerDemoMetrics[operator.name];
  const providerStations = useMemo(() => stations.filter(s => operator.name === "Custom Operator" || s.operator === operator.name), [operator]);
  const visibleStations = useMemo(() => providerStations.filter(s => (!query || `${s.name} ${s.district} ${s.id}`.toLowerCase().includes(query.toLowerCase())) && (activeFilter === "All sites" || (activeFilter === "Needs attention" ? needsAttention(s, tick) : s.status === "online"))), [providerStations, query, activeFilter, tick]);
  const metrics = useMemo(() => {
    return { needsAttention: providerStations.filter(station => needsAttention(station, tick)).length };
  }, [providerStations, tick]);
  const metricsHistory = useMemo(() => Array.from({length:8}, (_, index) => {
    const sampleTick = tick - (7 - index);
    return {
      utilizationLift: demoMetrics.utilizationLift + Math.sin(sampleTick * .42) * .8,
      adoptionRetention: demoMetrics.adoptionRetention + Math.sin(sampleTick * .31 + 1) * .65,
      moves: Math.max(0, demoMetrics.newSites + demoMetrics.relocations + Math.round(Math.sin(sampleTick * .5))),
    };
  }), [providerStations, tick, demoMetrics]);
  const peakStation = providerStations.reduce<Station | null>((peak, station) => !peak || demoUtilization(station, tick) > demoUtilization(peak, tick) ? station : peak, null);
  const liveUtil = selected ? Math.max(8, Math.min(99, demoUtilization(selected, tick) - (simulating && selected.utilization > 80 ? 14 : 0))) : 0;

  useEffect(() => { const timer = window.setInterval(() => setTick(v => v + 1), 4800); return () => window.clearInterval(timer); }, []);
  useEffect(() => { if (tick === 0) return; setEvents(e => [e[2], e[0], e[1]]); }, [tick]);
  useEffect(() => { const match = stations.find(s => operator.name === "Custom Operator" || s.operator === operator.name); setSelected(match || null); }, [operator.name]);
  useEffect(() => { if (!simulating) return; const timer = window.setInterval(() => { setTick(v => v + 1); setEvents(e => ["Demo reroute example: sessions assigned to nearby hubs", "Demo forecast example: queue time reduced by 11 min", "Demo charging window example recalculated for Sukhumvit"] .slice(tick % 3).concat(e).slice(0,3)); }, 2400); return () => window.clearInterval(timer); }, [simulating, tick]);
  useEffect(() => { if (!toast) return; const t = window.setTimeout(() => setToast(""), 2600); return () => window.clearTimeout(t); }, [toast]);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const focus = params.get("focus");
    if (!focus) return;
    if (focus === "sites") {
      setLayers({heat:false,flow:false,new:true,move:true});
      setRecommendationsOnly(true);
      setSelected(null);
      setSiteExploreRequest(v => v + 1);
    } else if (focus === "relocations") {
      setLayers(v => ({...v,move:true}));
      const source = stations.find(station => station.name === relocationSites[0].name);
      if (source) setSelected(source);
    } else if (focus === "station") {
      const station = stations.find(item => item.id === params.get("stationId"));
      if (station) setSelected(station);
    }
    const frame = window.requestAnimationFrame(() => document.getElementById("network-map")?.scrollIntoView({behavior:"smooth",block:"center"}));
    return () => window.cancelAnimationFrame(frame);
  }, []);
  const toggle = (key: LayerKey) => { setRecommendationsOnly(false); setLayers(v => ({...v,[key]:!v[key]})); };
  const openRecommendation = (kind: "expansion" | "relocation" | "demand") => {
    setRecommendationsOnly(false);
    setLayers(v => ({...v,new:true,move:true}));
    if (kind === "expansion") setSiteExploreRequest(v => v + 1);
    if (kind === "relocation") {
      const source = providerStations.find(station => station.name === relocationSites[0].name);
      if (source) setSelected(source);
    }
    if (kind === "demand" && peakStation) setSelected(peakStation);
    setToast(kind === "expansion" ? "Showing demo expansion opportunities" : kind === "relocation" ? "Showing demo relocation opportunity" : "Showing highest-demand demo station");
  };
  const runSimulation = () => { if (!selected || selected.utilization <= 80) { setToast("No reroute needed below the 80% peak threshold"); return; } setSimulating(true); setToast("Demo peak-load simulation started"); setEvents(["Demo simulation: 4 sessions shown as redistributed across nearby hubs", ...events].slice(0,3)); window.setTimeout(() => setSimulating(false), 10000); };

  return <main className="app-shell" style={{"--accent":operator.color,"--accent-soft":operator.tint} as React.CSSProperties}>
    <aside className="sidebar">
      <div className="brand-lockup"><div className="brand-mark"><Zap size={19} fill="white"/></div><div><strong>gridpulse<span>TH</span></strong><small>NETWORK INTELLIGENCE</small></div></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav"><a className="nav-link" href="/"><Gauge size={17}/> Overview</a><a className="nav-link active" href="/"><MapIcon size={17}/> Network map <span className="nav-count">{providerStations.length}</span></a><a className="nav-link" href="/driver"><BatteryCharging size={17}/> Driver preview <span className="nav-new">NEW</span></a><a className="nav-link" href="/insights"><Activity size={17}/> Insights</a></nav>
      <div className="workspace-label network-label">YOUR NETWORK <button title="Network settings"><Settings2 size={14}/></button></div>
      <div className="operator-mini"><span className="operator-avatar">{operator.short}</span><span><b>{operator.name}</b><small>{operator.stations}</small></span><span className="online-mini"/></div>
      <div className="sidebar-bottom"><div className="ai-mini"><span className="ai-mini-icon"><Sparkles size={15}/></span><div><b>Pulse AI</b><small>Demo recommendations</small></div><ChevronRight size={15}/></div><div className="user-profile"><div className="user-avatar">TA</div><div><b>Team Admin</b><small>Network operator</small></div><ChevronDown size={15}/></div></div>
    </aside>

    <section className="main-area">
      <header className="topbar"><div className="breadcrumb"><button className="collapse-sidebar"><ChevronLeft size={16}/></button><span>Network</span><ChevronRight size={14}/><b>Bangkok command center</b></div><div className="top-actions"><div className="live-status"><span className="pulse-dot"/> Demo telemetry <span className="live-divider"/> Refreshes every 5 sec</div><button className="icon-button" title="Notifications" onClick={() => setToast("You're all caught up") }><Bell size={17}/><i/></button><div className="profile-dot">TA</div></div></header>
      <div className="content-wrap">
        <div className="page-heading"><div><div className="eyebrow"><span className="crumb-dot"/> THAILAND · CENTRAL REGION</div><h1>Network command center</h1><p>Bangkok and eastern corridor · {providerStations.length} sampled sites · <span className="updated"><span className="tiny-pulse"/> Demo telemetry · 5 sec refresh</span></p></div><div className="heading-actions"><button className="button button-secondary" onClick={() => setShowAi(v => !v)}><Sparkles size={15}/> {showAi ? "Map AI overlay on" : "Map AI overlay off"}</button><button className="button button-primary" onClick={() => { setLayers({heat:false,flow:false,new:true,move:true}); setRecommendationsOnly(true); setSelected(null); setSiteExploreRequest(v => v + 1); setToast("Showing recommended sites only"); }}><MapPin size={15}/> Explore sites</button></div></div>
        <section className="ai-recommendations" aria-labelledby="ai-recommendations-title">
          <div className="ai-recommendations-top"><div className="ai-recommendations-title"><span className="ai-recommendations-mark"><Sparkles size={17}/></span><div><div className="ai-recommendations-heading"><h2 id="ai-recommendations-title">Pulse AI recommendations</h2><span className="demo-tag">DEMO</span></div><p>New suggestions from sample network data</p></div></div><div className="recommendation-header-actions"><span className="recommendation-count">3 featured</span><Link className="recommendation-explore" href="/insights">Explore all <ArrowRight size={13}/></Link></div></div>
          <div className="recommendation-grid">
            <article className="recommendation-card"><div className="recommendation-card-top"><span className="recommendation-type"><MapPin size={13}/> EXPANSION</span><span className="demo-confidence">Sample</span></div><h3>{expansionSites[0].name}</h3><p>{expansionSites[0].reason}. Example projected use: {expansionSites[0].utilization}%.</p><button onClick={() => openRecommendation("expansion")}>View on map <ArrowRight size={13}/></button></article>
            <article className="recommendation-card"><div className="recommendation-card-top"><span className="recommendation-type amber-type"><ArrowUpRight size={13}/> RELOCATION</span><span className="demo-confidence">Sample</span></div><h3>{relocationSites[0].name}</h3><p>{relocationSites[0].fromUtil}% current use → {relocationSites[0].toUtil}% at {relocationSites[0].target}. Example savings: {relocationSites[0].savings}.</p><button onClick={() => openRecommendation("relocation")}>View on map <ArrowRight size={13}/></button></article>
            <article className="recommendation-card"><div className="recommendation-card-top"><span className="recommendation-type demand-type"><Activity size={13}/> DEMAND</span><span className="demo-confidence">Sample</span></div><h3>{peakStation ? peakStation.district : "No station data"}</h3><p>{peakStation ? `${demoUtilization(peakStation,tick)}% demo utilization at ${peakStation.name}.` : "No station is available for this operator."} Highest value in the current sample; this is not a demand forecast.</p><button onClick={() => openRecommendation("demand")} disabled={!peakStation}>View station <ArrowRight size={13}/></button></article>
          </div>
        </section>
        <div className="kpi-grid">
          <article className="kpi-card"><div className="kpi-top"><span>Network utilization lift</span><span className="kpi-icon blue"><Activity size={15}/></span></div><div className="kpi-value">+{demoMetrics.utilizationLift.toFixed(1)}% <span className="trend"><ArrowUpRight size={13}/> {demoMetrics.utilizationTrend}%</span></div><div className="kpi-foot"><span>vs. last 30 days</span><MiniLine values={metricsHistory.map(point => point.utilizationLift)} color={operator.color} label="Demo network utilization lift for this provider"/></div></article>
          <article className="kpi-card"><div className="kpi-top"><span>Driver adoption & retention</span><span className="kpi-icon violet"><ArrowRight size={15}/></span></div><div className="kpi-value">+{demoMetrics.adoptionRetention.toFixed(1)}% <span className="trend"><ArrowUpRight size={13}/> {demoMetrics.adoptionTrend}%</span></div><div className="kpi-foot"><span>returning drivers</span><MiniLine values={metricsHistory.map(point => point.adoptionRetention)} color="#8665db" label="Demo driver adoption and retention for this provider"/></div></article>
          <article className="kpi-card"><div className="kpi-top"><span>Charged bay availability</span><span className="kpi-icon green"><BatteryCharging size={15}/></span></div><div className="kpi-value">{demoMetrics.availability.toFixed(1)}<small>%</small></div><div className="kpi-foot"><span>{demoMetrics.readyBays} of {demoMetrics.totalBays} demo bays ready</span><MiniProgress value={demoMetrics.availability} color="#19a777" label={`${demoMetrics.readyBays} of ${demoMetrics.totalBays} demo bays available`}/></div></article>
          <article className="kpi-card"><div className="kpi-top"><span>Recommended site moves</span><span className="kpi-icon amber"><MapPin size={15}/></span></div><div className="kpi-value">{demoMetrics.newSites + demoMetrics.relocations}<small className="moves-text">site actions</small></div><div className="kpi-foot"><span><i className="move-new">{demoMetrics.newSites} new</i> · <i className="move-relocate">{demoMetrics.relocations} relocations</i></span><MiniBars values={metricsHistory.map(point => point.moves)} color="#e59a32" label="Provider site move recommendations"/></div></article>
        </div>

        <div className="map-toolbar" id="network-map"><div className="map-title"><span className="map-title-icon"><MapIcon size={17}/></span><div><b>Network map</b><small><span className="tiny-pulse"/> Demo demand · refreshed {tick % 2 ? "just now" : "4 sec ago"}</small></div></div><div className="map-controls"><label className="operator-select"><span className="operator-avatar tiny" style={{background:operator.color}}>{operator.short}</span><select aria-label="Select operator" value={operator.name} onChange={e => setOperator(operators.find(o => o.name === e.target.value) || operators[0])}>{operators.map(o => <option key={o.name}>{o.name}</option>)}</select><ChevronDown size={13}/></label><button className="map-control-btn" onClick={() => setToast("Map centered on Bangkok")} title="Recenter map"><Crosshair size={15}/></button></div></div>

        <div className="map-and-list">
          <aside className="station-list-panel"><div className="list-header"><div><b>Station utilization</b><span className="station-total">{visibleStations.length}</span></div><button className="more-button" title="Station options"><Settings2 size={15}/></button></div><div className="station-search"><Search size={15}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search stations…"/><kbd>⌘ K</kbd></div><div className="filter-row"><button className={activeFilter === "All sites" ? "filter-chip selected" : "filter-chip"} onClick={() => setActiveFilter("All sites")}>All sites</button><button className={activeFilter === "Needs attention" ? "filter-chip selected" : "filter-chip"} onClick={() => setActiveFilter("Needs attention")}>Needs attention <span>{metrics.needsAttention}</span></button></div><div className="station-list">{visibleStations.map(s => <button key={s.id} className={`station-row ${selected?.id === s.id ? "chosen" : ""}`} onClick={() => { setRecommendationsOnly(false); setSelected(s); }}><span className={`status-indicator ${s.status}`}/><span className="station-row-main"><b>{s.name}</b><small>{s.district} <span>·</span> {s.id}</small></span><span className="station-row-stat"><b>{demoUtilization(s, tick)}%</b><span className="utilization-track" role="img" aria-label={`${demoUtilization(s, tick)} percent utilization`}><i className={s.status} style={{width:`${demoUtilization(s, tick)}%`}}/></span><small>{s.available}/{s.bays} free</small></span></button>)}{visibleStations.length === 0 && <div className="empty-search">No stations match that search.</div>}</div><div className="list-footer"><span><i className="status-indicator online"/> Online</span><span><i className="status-indicator busy"/> High demand</span><span><i className="status-indicator offline"/> Offline</span></div></aside>

          <div className="map-stage"><NetworkMap stations={visibleStations} selected={selected} onSelect={setSelected} layers={layers} recommendationsOnly={recommendationsOnly} operatorColor={operator.color} tick={tick} corridors={corridors} expansionSites={expansionSites} relocationSites={relocationSites} siteExploreRequest={siteExploreRequest}/>
            <div className="map-layer-pills">{(Object.keys(layerNames) as LayerKey[]).map(key => <button key={key} className={layers[key] ? `layer-pill on layer-${key}` : "layer-pill"} onClick={() => toggle(key)}><span className="layer-mark"/>{layerNames[key]}</button>)}</div>
            <div className="map-zoom"><button onClick={() => setToast("Zoom in")} aria-label="Zoom in">+</button><button onClick={() => setToast("Zoom out")} aria-label="Zoom out">−</button></div>
            {!recommendationsOnly && showAi && <div className="map-ai-card"><div className="ai-card-heading"><span className="ai-orb"><Sparkles size={14}/></span><div><b>Pulse AI</b><small><span className="tiny-pulse"/> Provider sample insight</small></div><button onClick={() => setShowAi(false)} aria-label="Close AI insights">×</button></div>{peakStation && <div className="ai-insight"><span className="insight-icon"><ArrowUpRight size={14}/></span><div><b>Highest demand: {peakStation.district}</b><small>{demoUtilization(peakStation, tick)}% at {peakStation.name}</small></div></div>}<div className="ai-insight"><span className="insight-icon green-insight"><Cpu size={13}/></span><div><b>{metrics.needsAttention} sites need attention</b><small>Offline or above 85% utilization</small></div></div><div className="ai-card-footer">Using <b>{providerStations.length} demo sites</b></div></div>}
            {!recommendationsOnly && selected && <div className="station-detail-card"><div className="detail-top"><div className="detail-station-icon"><Zap size={16}/></div><div className="detail-heading"><div><b>{selected.name}</b><button onClick={() => setSelected(null)} aria-label="Close station detail">×</button></div><small>{selected.district} · {selected.id}</small></div></div><div className="detail-status"><span className={`status-badge ${selected.status}`}><i/> {selected.status === "online" ? "Online" : selected.status === "busy" ? "High demand" : "Offline"}</span><span className="detail-updated">Demo telemetry</span></div><div className="detail-metrics"><div><small>Utilization</small><b>{liveUtil}%</b><div className="meter"><i style={{width:`${liveUtil}%`,background:liveUtil > 80 ? "#f59e0b" : operator.color}}/></div></div><div><small>Available bays</small><b>{selected.available}<span> / {selected.bays}</span></b></div><div><small>Rate</small><b>{selected.rate ? `฿${selected.rate.toFixed(1)}` : "Swap"}<span>{selected.rate ? "/kWh" : " packs"}</span></b></div></div><div className="detail-footer"><span><span className="connector-dot"/> {selected.power}</span><button onClick={runSimulation} disabled={simulating} className={simulating ? "simulate-button running" : "simulate-button"}>{simulating ? <><span className="tiny-pulse"/> Simulating…</> : <><Sparkles size={13}/> Simulate demo reroute</>}</button></div></div>}
          </div>
        </div>
        <div className="below-map-row"><div className="ai-activity-line"><span className="activity-icon"><Sparkles size={14}/></span><b>Demo activity</b><span className="activity-separator"/><span className="activity-message">{events[0]}</span><span className="activity-time">sample event</span></div><a className="driver-link" href="/driver">Open driver experience <ArrowRight size={14}/></a></div>
      </div>
    </section>
    {toast && <div className="toast"><span className="toast-check">✓</span>{toast}</div>}
  </main>;
}
