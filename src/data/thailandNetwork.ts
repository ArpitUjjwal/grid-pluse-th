export type Station = {
  id: string; name: string; operator: string; district: string; lat: number; lng: number;
  status: "online" | "busy" | "offline"; utilization: number; bays: number; available: number;
  rate: number; power: string; connector: string; kind?: "swap";
};

export const demoUtilization = (station: Pick<Station, "utilization" | "lat">, tick: number) =>
  Math.max(0, Math.min(100, station.utilization + Math.round(4 * Math.sin(tick * .55 + station.lat * 100))));

export const operators = [
  { name: "PEA VOLTA", short: "PV", color: "#3463f5", tint: "#eef2ff", stations: "384 stations" },
  { name: "EV Station PluZ", short: "PZ", color: "#13a873", tint: "#e8f8f1", stations: "216 stations" },
  { name: "EA Anywhere", short: "EA", color: "#7c5ce5", tint: "#f1edff", stations: "142 stations" },
  { name: "Custom Operator", short: "CO", color: "#ed8b32", tint: "#fff4e9", stations: "Your network" },
];

export const stations: Station[] = [
  { id:"PV-104", name:"Sukhumvit 24 Hub", operator:"PEA VOLTA", district:"Khlong Toei", lat:13.7264,lng:100.5698,status:"online",utilization:86,bays:8,available:2,rate:7.5,power:"180 kW",connector:"CCS2 · Type 2" },
  { id:"PV-118", name:"CentralWorld Charge Point", operator:"PEA VOLTA", district:"Pathum Wan", lat:13.7466,lng:100.5393,status:"busy",utilization:92,bays:12,available:1,rate:8.2,power:"240 kW",connector:"CCS2 · Type 2" },
  { id:"PV-032", name:"Silom Edge", operator:"PEA VOLTA", district:"Bang Rak", lat:13.7287,lng:100.5342,status:"online",utilization:72,bays:6,available:3,rate:7.2,power:"120 kW",connector:"CCS2 · Type 2" },
  { id:"PV-221", name:"Rama IV Gateway", operator:"PEA VOLTA", district:"Sathon", lat:13.7169,lng:100.5461,status:"online",utilization:67,bays:8,available:3,rate:7.5,power:"180 kW",connector:"CCS2 · Type 2" },
  { id:"PV-087", name:"One Bangkok", operator:"PEA VOLTA", district:"Pathum Wan", lat:13.7258,lng:100.5519,status:"online",utilization:78,bays:10,available:2,rate:8.0,power:"240 kW",connector:"CCS2 · Type 2" },
  { id:"PV-156", name:"Bang Na Interchange", operator:"PEA VOLTA", district:"Bang Na", lat:13.6684,lng:100.6052,status:"online",utilization:64,bays:8,available:4,rate:6.9,power:"180 kW",connector:"CCS2 · Type 2" },
  { id:"PZ-043", name:"Emporium EV Hub", operator:"EV Station PluZ", district:"Khlong Toei", lat:13.7309,lng:100.5691,status:"online",utilization:81,bays:6,available:1,rate:8.0,power:"120 kW",connector:"CCS2 · Type 2" },
  { id:"EA-018", name:"Ratchada Central", operator:"EA Anywhere", district:"Din Daeng", lat:13.7652,lng:100.5738,status:"online",utilization:58,bays:10,available:4,rate:7.7,power:"150 kW",connector:"CCS2 · Type 2" },
  { id:"PV-303", name:"Motorway 7 — Lat Krabang", operator:"PEA VOLTA", district:"Lat Krabang", lat:13.7211,lng:100.7851,status:"online",utilization:74,bays:12,available:3,rate:6.5,power:"180 kW",connector:"CCS2 · Type 2" },
  { id:"SW-009", name:"Sukhumvit Swap Station", operator:"PEA VOLTA", district:"Watthana", lat:13.7395,lng:100.5627,status:"online",utilization:69,bays:4,available:3,rate:0,power:"8 charged packs",connector:"Gogoro · Honda",kind:"swap" },
  { id:"PV-067", name:"Rama IX Smart Hub", operator:"PEA VOLTA", district:"Huai Khwang", lat:13.7571,lng:100.5664,status:"offline",utilization:12,bays:8,available:0,rate:7.0,power:"180 kW",connector:"CCS2 · Type 2" },
  { id:"PV-192", name:"Ari Community Station", operator:"PEA VOLTA", district:"Phaya Thai", lat:13.7797,lng:100.5448,status:"online",utilization:62,bays:6,available:2,rate:7.2,power:"120 kW",connector:"CCS2 · Type 2" },
];

export const expansionSites = [
  { id:"NEW-01",name:"Sukhumvit 71",district:"Phra Khanong",lat:13.7158,lng:100.5971,utilization:91,gap:"38 bays / peak",payback:"18 months",investment:"฿4.8M",reason:"Commuter demand is up 31% this month" },
  { id:"NEW-02",name:"Rama IV · Khlong Toei",district:"Khlong Toei",lat:13.7101,lng:100.5611,utilization:88,gap:"26 bays / peak",payback:"21 months",investment:"฿3.6M",reason:"Evening queue spillover detected" },
  { id:"NEW-03",name:"Ratchadaphisek North",district:"Chatuchak",lat:13.7987,lng:100.5742,utilization:84,gap:"19 bays / peak",payback:"23 months",investment:"฿3.2M",reason:"Underserved residential catchment" },
  { id:"NEW-04",name:"Motorway 7 · Chachoengsao",district:"Bang Pakong",lat:13.5692,lng:100.9458,utilization:82,gap:"17 bays / peak",payback:"26 months",investment:"฿5.1M",reason:"Long-haul corridor coverage gap" },
];

export const relocationSites = [
  { id:"MOVE-01",name:"Rama IX Smart Hub",from:[13.7571,100.5664] as [number,number],to:[13.7492,100.5904] as [number,number],target:"Phra Ram 9 East",fromUtil:12,toUtil:83,savings:"฿420k / yr" },
  { id:"MOVE-02",name:"Lat Phrao 101",from:[13.8038,100.6262] as [number,number],to:[13.7931,100.5942] as [number,number],target:"Ratchadaphisek",fromUtil:19,toUtil:76,savings:"฿310k / yr" },
];

export const corridors = [
  { name:"Sukhumvit",points:[[13.7395,100.5627],[13.7264,100.5698],[13.7158,100.5971],[13.6684,100.6052]] as [number,number][] },
  { name:"Silom · Rama IV",points:[[13.7287,100.5342],[13.7169,100.5461],[13.7101,100.5611],[13.7258,100.5519]] as [number,number][] },
  { name:"Ratchada",points:[[13.7797,100.5448],[13.7652,100.5738],[13.7571,100.5664],[13.7987,100.5742]] as [number,number][] },
  { name:"Motorway 7",points:[[13.7211,100.7851],[13.6785,100.8441],[13.5692,100.9458]] as [number,number][] },
];

export const initialEvents = [
  "Demand forecast refreshed for Sukhumvit corridor",
  "2 drivers rerouted away from a busy hub",
  "Rama IV evening peak now predicted at 18:30",
];
