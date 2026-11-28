"use client";

import { Circle, CircleMarker, MapContainer, Marker, Polyline, Popup, TileLayer, Tooltip } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Station } from "@/data/thailandNetwork";

type Props = {
  stations: Station[]; selected: Station | null; onSelect: (station: Station) => void;
  layers: {heat:boolean;flow:boolean;new:boolean;move:boolean}; operatorColor: string;
  corridors: {name:string;points:[number,number][]}[];
  expansionSites: {id:string;name:string;district:string;lat:number;lng:number;utilization:number;gap:string;payback:string;investment:string;reason:string}[];
  relocationSites: {id:string;name:string;from:[number,number];to:[number,number];target:string;fromUtil:number;toUtil:number;savings:string}[];
};

const pinIcon = (color:string, text:string, active=false) => L.divIcon({
  className: "map-pin-shell", iconSize: [active ? 38 : 30, active ? 46 : 38], iconAnchor: [active ? 19 : 15, active ? 43 : 35],
  html: `<div class="map-pin ${active ? "active" : ""}" style="--pin:${color}"><span>${text}</span></div>`,
});
const triangleIcon = L.divIcon({className:"flow-arrow-shell",iconSize:[18,18],iconAnchor:[9,9],html:"<div class='flow-arrow'>›</div>"});

export default function NetworkMap({stations,selected,onSelect,layers,operatorColor,corridors,expansionSites,relocationSites}:Props) {
  return <MapContainer center={[13.72,100.62]} zoom={11} scrollWheelZoom={true} zoomControl={false} className="leaflet-map">
    <TileLayer className="darkened-street-tiles" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    {layers.heat && <>
      {[[13.729,100.568,1250],[13.746,100.54,1050],[13.716,100.55,900],[13.765,100.574,1150],[13.668,100.605,850],[13.721,100.785,900]].map(([lat,lng,r],i)=><Circle key={i} center={[lat,lng]} radius={r} pathOptions={{color:"#fb923c",weight:0,fillColor:i%2?"#fb7185":"#fbbf24",fillOpacity:.13}} />)}
      {[[13.729,100.568],[13.746,100.54],[13.716,100.55],[13.765,100.574],[13.668,100.605],[13.721,100.785]].map(([lat,lng],i)=><Circle key={`core-${i}`} center={[lat,lng]} radius={250} pathOptions={{color:"#fb7185",weight:0,fillColor:"#fb7185",fillOpacity:.2}} />)}
    </>}
    {layers.flow && corridors.map(c=><Polyline key={c.name} positions={c.points} pathOptions={{color:"#39d6c2",weight:3,opacity:.75,dashArray:"7 9"}}>{c.points.slice(1).map((p,i)=><Marker key={i} position={p} icon={triangleIcon}><Tooltip direction="top">{c.name} · peak commuter flow</Tooltip></Marker>)}</Polyline>)}
    {stations.map(station=><Marker key={station.id} position={[station.lat,station.lng]} icon={pinIcon(station.status === "offline" ? "#e87975" : station.status === "busy" ? "#f0a43b" : operatorColor, station.id === selected?.id ? "✦" : station.kind ? "↻" : "⚡", station.id === selected?.id)} eventHandlers={{click:()=>onSelect(station)}}><Tooltip direction="top" offset={[0,-26]}>{station.name} · {station.utilization}%</Tooltip></Marker>)}
    {layers.new && expansionSites.map(site=><Marker key={site.id} position={[site.lat,site.lng]} icon={pinIcon("#1fb981","+",false)}><Popup className="recommendation-popup"><div className="popup-kicker">✦ AI RECOMMENDATION</div><b>{site.name}</b><small>{site.district} · new charging site</small><div className="popup-stats"><span><b>{site.utilization}%</b><small>projected use</small></span><span><b>{site.payback}</b><small>payback</small></span></div><p>{site.reason}</p><div className="popup-footer">Demand gap <b>{site.gap}</b></div></Popup></Marker>)}
    {layers.move && relocationSites.map(site=><span key={`reloc-${site.id}`}><Polyline positions={[site.from,site.to]} pathOptions={{color:"#f3ad4b",weight:2.5,dashArray:"5 8",opacity:.9}}/><Marker position={site.from} icon={pinIcon("#f1a642","↗")}><Popup className="recommendation-popup"><div className="popup-kicker amber-text">↗ RELOCATION OPPORTUNITY</div><b>{site.name}</b><small>{site.fromUtil}% current utilization → {site.toUtil}% at {site.target}</small><div className="popup-footer">Estimated gain <b>{site.savings}</b></div></Popup></Marker><CircleMarker center={site.to} radius={7} pathOptions={{color:"#fff",weight:2,fillColor:"#f5bd65",fillOpacity:1}}><Tooltip>{site.target} · recommended destination</Tooltip></CircleMarker></span>)}
    <div className="map-attribution-badge"><span>✦</span> Bangkok demand model</div>
  </MapContainer>;
}
