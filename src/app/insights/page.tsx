import Link from "next/link";
import { Activity, AlertTriangle, ArrowLeft, ArrowRight, ArrowUpRight, MapPin, Sparkles } from "lucide-react";
import { expansionSites, relocationSites, stations } from "@/data/thailandNetwork";

type Insight = {
  id: string;
  category: "Expansion" | "Relocation" | "Needs attention";
  title: string;
  summary: string;
  evidence: string;
  href: string;
};

const insights: Insight[] = [
  ...expansionSites.map(site => ({
    id: site.id,
    category: "Expansion" as const,
    title: site.name,
    summary: site.reason,
    evidence: `${site.utilization}% projected use · ${site.gap} demand gap · ${site.payback} example payback`,
    href: "/?focus=sites#network-map",
  })),
  ...relocationSites.map(site => ({
    id: site.id,
    category: "Relocation" as const,
    title: `Relocate ${site.name}`,
    summary: `Move the site toward ${site.target} to better match the example demand pattern.`,
    evidence: `${site.fromUtil}% current use → ${site.toUtil}% at destination · ${site.savings} example savings`,
    href: "/?focus=relocations#network-map",
  })),
  ...stations.filter(station => station.status === "offline" || station.utilization >= 85).map(station => ({
    id: station.id,
    category: "Needs attention" as const,
    title: station.name,
    summary: station.status === "offline" ? "Sample station status is offline; check equipment and telemetry." : "Sample utilization is high; review nearby capacity and queue risk.",
    evidence: `${station.status === "offline" ? "Offline" : `${station.utilization}% utilization`} · ${station.district} · ${station.id}`,
    href: `/?focus=station&stationId=${encodeURIComponent(station.id)}#network-map`,
  })),
];

function categoryIcon(category: Insight["category"]) {
  if (category === "Expansion") return <MapPin size={15}/>;
  if (category === "Relocation") return <ArrowUpRight size={15}/>;
  return <AlertTriangle size={15}/>;
}

export default function InsightsPage() {
  return <main className="insights-page">
    <header className="insights-topbar">
      <Link className="insights-back" href="/"><ArrowLeft size={15}/> Command center</Link>
      <span className="insights-demo-status"><i/> Demo recommendations</span>
    </header>
    <div className="insights-content">
      <div className="insights-heading">
        <div>
          <div className="eyebrow"><span className="crumb-dot"/> NETWORK INTELLIGENCE</div>
          <h1>Insights</h1>
          <p>Review all current sample recommendations and open their locations on the network map.</p>
        </div>
        <Link className="button button-primary insights-primary-cta" href="/?focus=sites#network-map"><MapPin size={15}/> Explore recommended sites</Link>
      </div>

      <section className="insights-summary" aria-label="Recommendation summary">
        <span className="insights-summary-icon"><Sparkles size={20}/></span>
        <div><b>{insights.length} recommendations</b><p>Expansion, relocation, and station attention examples from the demo dataset.</p></div>
        <span className="demo-tag">DEMO</span>
      </section>

      <section className="insights-list" aria-label="All recommendations">
        {insights.map(item => <article className="insight-row" key={item.id}>
          <span className={`insight-row-icon ${item.category === "Relocation" ? "relocation" : item.category === "Needs attention" ? "attention" : ""}`}>{categoryIcon(item.category)}</span>
          <div className="insight-row-content">
            <div className="insight-row-meta"><span>{item.category}</span><span className="demo-confidence">Sample</span></div>
            <h2>{item.title}</h2>
            <p>{item.summary}</p>
            <small>{item.evidence}</small>
          </div>
          <Link className="insight-row-cta" href={item.href}>View on map <ArrowRight size={14}/></Link>
        </article>)}
      </section>

      <section className="insights-bottom-cta">
        <span><Activity size={17}/></span>
        <div><b>Ready to explore these opportunities?</b><p>Open the network map with recommended sites and overlays enabled.</p></div>
        <Link className="button button-primary" href="/?focus=sites#network-map">Explore on map <ArrowRight size={14}/></Link>
      </section>
    </div>
  </main>;
}
