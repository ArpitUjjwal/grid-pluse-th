"use client";

import { Fragment, useEffect } from "react";
import { Circle, CircleMarker, MapContainer, Marker, Pane, Polyline, Popup, TileLayer, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { demoUtilization, type Station } from "@/data/thailandNetwork";

type Props = {
  stations: Station[]; selected: Station | null; onSelect: (station: Station) => void;
  layers: {heat:boolean;flow:boolean;new:boolean;move:boolean}; operatorColor: string; tick: number;
  recommendationsOnly: boolean;
  corridors: {name:string;points:[number,number][]}[];
  expansionSites: {id:string;name:string;district:string;lat:number;lng:number;utilization:number;gap:string;payback:string;investment:string;reason:string}[];
  relocationSites: {id:string;name:string;from:[number,number];to:[number,number];target:string;fromUtil:number;toUtil:number;savings:string}[];
  siteExploreRequest: number;
};

const pinIcon = (color:string, text:string, active=false) => L.divIcon({
  className: "map-pin-shell", iconSize: [active ? 38 : 30, active ? 46 : 38], iconAnchor: [active ? 19 : 15, active ? 43 : 35],
  html: `<div class="map-pin ${active ? "active" : ""}" style="--pin:${color}"><span>${text}</span></div>`,
});
const triangleIcon = L.divIcon({className:"flow-arrow-shell",iconSize:[18,18],iconAnchor:[9,9],html:"<div class='flow-arrow'>›</div>"});

function ExploreSitesController({ request, sites }: { request: number; sites: Props["expansionSites"] }) {
  const map = useMap();

  useEffect(() => {
    if (request === 0 || sites.length === 0) return;
    const bounds = L.latLngBounds(sites.map(site => [site.lat, site.lng] as [number, number]));
    if (!bounds.isValid()) return;

    // The map sits inside a responsive flex layout. Recalculate its dimensions
    // after the new-site layer renders so the bounds target uses the visible map area.
    const frame = window.requestAnimationFrame(() => {
      map.invalidateSize({ pan: false });
      map.stop();
      map.flyToBounds(bounds, { padding: [72, 72], maxZoom: 13, duration: 1.1 });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [map, request, sites]);

  return null;
}

export default function NetworkMap({stations,selected,onSelect,layers,operatorColor,tick,corridors,expansionSites,relocationSites,siteExploreRequest,recommendationsOnly}:Props) {
  return <MapContainer center={[13.72,100.62]} zoom={11} scrollWheelZoom={true} zoomControl={false} className="leaflet-map">
    <ExploreSitesController request={siteExploreRequest} sites={expansionSites}/>
    <TileLayer className="darkened-street-tiles" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    {!recommendationsOnly && layers.heat && <Pane name="heatmapPane" style={{zIndex:350,pointerEvents:"none"}}>{stations.map(station => {
      const liveUtil = demoUtilization(station, tick);
      const color = liveUtil >= 85 ? "#fb7185" : liveUtil >= 65 ? "#fbbf24" : "#34d399";
      return <Fragment key={`heat-${station.id}`}>
        <Circle center={[station.lat, station.lng]} radius={1700 + liveUtil * 5} interactive={false} pathOptions={{color:"transparent",weight:0,fillColor:color,fillOpacity:.09 + liveUtil * .00045}} />
        <Circle center={[station.lat, station.lng]} radius={950 + liveUtil * 3} interactive={false} pathOptions={{color:"transparent",weight:0,fillColor:color,fillOpacity:.13 + liveUtil * .00055}} />
        <Circle center={[station.lat, station.lng]} radius={420 + liveUtil} interactive={false} pathOptions={{color:"transparent",weight:0,fillColor:color,fillOpacity:.2 + liveUtil * .00065}} />
      </Fragment>;
    })}</Pane>}
    {!recommendationsOnly && layers.flow && <Pane name="corridorPane" style={{zIndex:420}}>{corridors.map(c=><Fragment key={c.name}><Polyline positions={c.points} interactive={false} pathOptions={{color:"#fff",weight:8,opacity:.9,dashArray:"2 10",lineCap:"round"}}/><Polyline positions={c.points} pathOptions={{color:"#007f87",weight:4,opacity:1,dashArray:"2 10",lineCap:"round"}}>{c.points.slice(1).map((p,i)=><Marker key={i} position={p} icon={triangleIcon}><Tooltip direction="top">{c.name} · peak commuter flow</Tooltip></Marker>)}</Polyline></Fragment>)}</Pane>}
    {!recommendationsOnly && stations.map(station=><Marker key={station.id} position={[station.lat,station.lng]} icon={pinIcon(station.status === "offline" ? "#e87975" : station.status === "busy" ? "#f0a43b" : operatorColor, station.id === selected?.id ? "✦" : station.kind ? "↻" : "⚡", station.id === selected?.id)} eventHandlers={{click:()=>onSelect(station)}}><Tooltip direction="top" offset={[0,-26]}>{station.name} · {station.utilization}%</Tooltip></Marker>)}
    {layers.new && expansionSites.map(site=><Marker key={site.id} position={[site.lat,site.lng]} icon={pinIcon("#765ee8","AI",false)}><Popup className="recommendation-popup"><div className="popup-kicker">✦ AI RECOMMENDATION</div><b>{site.name}</b><small>{site.district} · new charging site</small><div className="popup-stats"><span><b>{site.utilization}%</b><small>projected use</small></span><span><b>{site.payback}</b><small>payback</small></span></div><p>{site.reason}</p><div className="popup-footer">Demand gap <b>{site.gap}</b></div></Popup></Marker>)}
    {layers.move && relocationSites.map(site=><span key={`reloc-${site.id}`}><Polyline positions={[site.from,site.to]} pathOptions={{color:"#f3ad4b",weight:2.5,dashArray:"5 8",opacity:.9}}/><Marker position={site.from} icon={pinIcon("#f1a642","↗")}><Popup className="recommendation-popup"><div className="popup-kicker amber-text">↗ RELOCATION OPPORTUNITY</div><b>{site.name}</b><small>{site.fromUtil}% current utilization → {site.toUtil}% at {site.target}</small><div className="popup-footer">Estimated gain <b>{site.savings}</b></div></Popup></Marker><CircleMarker center={site.to} radius={7} pathOptions={{color:"#fff",weight:2,fillColor:"#f5bd65",fillOpacity:1}}><Tooltip>{site.target} · recommended destination</Tooltip></CircleMarker></span>)}
    {!recommendationsOnly && <div className="map-attribution-badge"><span>✦</span> Demo demand · updates every 5s</div>}
  </MapContainer>;
}
