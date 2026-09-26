import { useSyncExternalStore } from "react";

export type Severity = "Low" | "Moderate" | "High" | "Critical";
export type Level3 = "Low" | "Medium" | "High";
export type DefectStatus = "Open" | "Monitoring" | "Repair scheduled" | "Repaired" | "Closed";

export interface Project {
  id: string;
  name: string;
  client: string;
  address: string;
  structureType: string;
  constructionYear: number;
  inspectionDate: string;
  inspector: string;
  status: "Active" | "On hold" | "Completed";
  notes: string;
}

export interface Inspection {
  id: string;
  projectId: string;
  date: string;
  inspector: string;
  structure: string;
  status: "Draft" | "In progress" | "Completed";
}

export interface HistoryEntry {
  date: string;
  by: string;
  text: string;
}

export interface Defect {
  id: string;
  projectId: string;
  inspectionId: string;
  structure: string;
  element: string;
  location: string;
  level: string;
  grid: string;
  type: string;
  length: number;
  width: number;
  depth: number;
  orientation: string;
  areas: number;
  observed: string;
  severity: Severity;
  extent: string;
  rebarExposed: boolean;
  rebarCorrosion: boolean;
  looseConcrete: boolean;
  waterIngress: boolean;
  riskPeople: Level3;
  riskStructure: Level3;
  causes: string[];
  confidence: Level3;
  causeNotes: string;
  actions: string[];
  priority: Level3;
  timeframe: string;
  notes: string;
  status: DefectStatus;
  history: HistoryEntry[];
}

export const STRUCTURES = ["Parking garage", "Bridge", "Balcony", "Column", "Beam", "Slab", "Wall", "Façade", "Stair", "Other"];
export const DEFECT_TYPES = ["Concrete spalling", "Delamination", "Cracking", "Corrosion staining", "Exposed reinforcement", "Carbonation-related deterioration", "Chloride-related deterioration", "Freeze-thaw damage", "Moisture damage", "Impact damage", "Other"];
export const CAUSES = ["Reinforcement corrosion", "Carbonation", "Chloride ingress", "Poor concrete quality", "Insufficient cover", "Freeze-thaw", "Water ingress", "Construction defect", "Mechanical impact", "Chemical attack", "Unknown"];
export const ACTIONS = ["Monitor", "Remove loose concrete", "Sounding/delamination survey", "Further investigation", "Reinforcement cleaning", "Reinforcement replacement", "Corrosion protection", "Concrete patch repair", "Cathodic protection investigation", "Waterproofing", "Structural assessment", "Immediate safety action"];
export const SEVERITIES: Severity[] = ["Low", "Moderate", "High", "Critical"];
export const STATUSES: DefectStatus[] = ["Open", "Monitoring", "Repair scheduled", "Repaired", "Closed"];

export const area = (d: Defect) => +((d.length * d.width) / 10000).toFixed(3); // m² from cm
export const volume = (d: Defect) => +((d.length * d.width * d.depth) / 1000).toFixed(2); // litres from cm

interface State {
  projects: Project[];
  inspections: Inspection[];
  defects: Defect[];
}

const mk = (p: Partial<Defect> & Pick<Defect, "id" | "projectId" | "type" | "severity">): Defect => ({
  inspectionId: "INS-001", structure: "Parking garage", element: "Slab", location: "Bay 12, soffit", level: "P2", grid: "C/4",
  length: 60, width: 35, depth: 4, orientation: "Horizontal (soffit)", areas: 1, observed: "2026-09-10",
  extent: "Localized", rebarExposed: false, rebarCorrosion: false, looseConcrete: false, waterIngress: false,
  riskPeople: "Low", riskStructure: "Low", causes: ["Unknown"], confidence: "Low", causeNotes: "",
  actions: ["Monitor"], priority: "Low", timeframe: "12 months", notes: "", status: "Open",
  history: [{ date: "2026-09-10", by: "A. Moreau", text: "Defect recorded during initial inspection." }],
  ...p,
});

const seed: State = {
  projects: [
    { id: "PRJ-001", name: "Harbourview Parking Structure", client: "Harbourview Estates Ltd.", address: "220 Quay Street", structureType: "Parking garage", constructionYear: 1987, inspectionDate: "2026-09-10", inspector: "A. Moreau, P.Eng.", status: "Active", notes: "Annual condition survey, levels P1–P3." },
    { id: "PRJ-002", name: "Linden Residences Balconies", client: "Linden Strata Council", address: "48 Linden Avenue", structureType: "Balcony", constructionYear: 1974, inspectionDate: "2026-08-22", inspector: "J. Okafor", status: "Active", notes: "Balcony slab edge spalling reported by residents." },
    { id: "PRJ-003", name: "Mill Creek Overpass", client: "County Public Works", address: "Route 9, km 14.2", structureType: "Bridge", constructionYear: 1968, inspectionDate: "2026-06-03", inspector: "A. Moreau, P.Eng.", status: "Completed", notes: "Pier and deck soffit visual inspection." },
  ],
  inspections: [
    { id: "INS-001", projectId: "PRJ-001", date: "2026-09-10", inspector: "A. Moreau", structure: "Parking garage — P2", status: "In progress" },
    { id: "INS-002", projectId: "PRJ-002", date: "2026-08-22", inspector: "J. Okafor", structure: "Balconies — stacks A/B", status: "Completed" },
    { id: "INS-003", projectId: "PRJ-003", date: "2026-06-03", inspector: "A. Moreau", structure: "Piers 2–3, deck soffit", status: "Completed" },
    { id: "INS-004", projectId: "PRJ-001", date: "2026-09-18", inspector: "J. Okafor", structure: "Parking garage — P1", status: "Draft" },
  ],
  defects: [
    mk({ id: "D-001", projectId: "PRJ-001", type: "Concrete spalling", severity: "High", rebarExposed: true, rebarCorrosion: true, looseConcrete: true, riskPeople: "High", riskStructure: "Medium", causes: ["Reinforcement corrosion", "Chloride ingress"], confidence: "Medium", causeNotes: "De-icing salt exposure; rust staining around spall perimeter.", actions: ["Remove loose concrete", "Reinforcement cleaning", "Concrete patch repair"], priority: "High", timeframe: "Within 1 month", status: "Repair scheduled" }),
    mk({ id: "D-002", projectId: "PRJ-001", type: "Delamination", severity: "Moderate", location: "Bay 14, drive aisle", grid: "D/5", length: 120, width: 80, depth: 0, causes: ["Chloride ingress"], confidence: "Low", actions: ["Sounding/delamination survey"], priority: "Medium", timeframe: "3 months", riskStructure: "Medium" }),
    mk({ id: "D-003", projectId: "PRJ-001", type: "Cracking", severity: "Low", element: "Beam", location: "Ramp beam B3", grid: "A/2", length: 180, width: 0.3, depth: 0, causes: ["Unknown"], status: "Monitoring" }),
    mk({ id: "D-004", projectId: "PRJ-002", inspectionId: "INS-002", structure: "Balcony", element: "Slab", location: "Unit 504, slab edge", level: "5", grid: "Stack A", type: "Concrete spalling", severity: "Critical", length: 45, width: 20, depth: 6, rebarExposed: true, rebarCorrosion: true, looseConcrete: true, riskPeople: "High", riskStructure: "High", causes: ["Insufficient cover", "Carbonation"], confidence: "High", actions: ["Immediate safety action", "Remove loose concrete", "Structural assessment"], priority: "High", timeframe: "Immediate", observed: "2026-08-22" }),
    mk({ id: "D-005", projectId: "PRJ-002", inspectionId: "INS-002", structure: "Balcony", element: "Slab", location: "Unit 302, soffit", level: "3", grid: "Stack B", type: "Corrosion staining", severity: "Moderate", causes: ["Carbonation", "Water ingress"], confidence: "Medium", waterIngress: true, actions: ["Further investigation", "Waterproofing"], priority: "Medium", timeframe: "3 months", observed: "2026-08-22" }),
    mk({ id: "D-006", projectId: "PRJ-003", inspectionId: "INS-003", structure: "Bridge", element: "Column", location: "Pier 2, east face", level: "Grade", grid: "P2-E", type: "Freeze-thaw damage", severity: "Moderate", length: 90, width: 60, depth: 3, causes: ["Freeze-thaw", "Poor concrete quality"], confidence: "Medium", actions: ["Concrete patch repair"], priority: "Medium", timeframe: "6 months", status: "Repaired", observed: "2026-06-03" }),
    mk({ id: "D-007", projectId: "PRJ-003", inspectionId: "INS-003", structure: "Bridge", element: "Slab", location: "Deck soffit span 2", level: "Deck", grid: "S2", type: "Exposed reinforcement", severity: "High", rebarExposed: true, rebarCorrosion: true, riskStructure: "High", riskPeople: "Medium", causes: ["Insufficient cover", "Reinforcement corrosion"], confidence: "High", actions: ["Structural assessment", "Corrosion protection"], priority: "High", timeframe: "Within 1 month", observed: "2026-06-03" }),
    mk({ id: "D-008", projectId: "PRJ-001", type: "Moisture damage", severity: "Low", element: "Wall", location: "Stair core north wall", level: "P3", grid: "F/1", waterIngress: true, causes: ["Water ingress"], confidence: "Medium", actions: ["Waterproofing"], status: "Closed" }),
  ],
};

const KEY = "streamspell-data-v1";
let state: State = seed;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = JSON.parse(raw);
  } catch {
    /* ignore */
  }
}

function set(next: State) {
  state = next;
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

export function useStore() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      if (!loaded) {
        load();
        l();
      }
      return () => listeners.delete(l);
    },
    () => state,
    () => seed,
  );
}

const today = () => new Date().toISOString().slice(0, 10);

export const actions = {
  addProject(p: Omit<Project, "id">) {
    const id = `PRJ-${String(state.projects.length + 1).padStart(3, "0")}`;
    set({ ...state, projects: [...state.projects, { ...p, id }] });
    return id;
  },
  addDefect(d: Omit<Defect, "id" | "history" | "inspectionId">, inspector: string) {
    const n = state.defects.length + 1;
    const id = `D-${String(n).padStart(3, "0")}`;
    const inspectionId = `INS-${String(state.inspections.length + 1).padStart(3, "0")}`;
    const insp: Inspection = { id: inspectionId, projectId: d.projectId, date: d.observed, inspector, structure: `${d.structure} — ${d.element}`, status: "Completed" };
    set({
      ...state,
      inspections: [...state.inspections, insp],
      defects: [...state.defects, { ...d, id, inspectionId, history: [{ date: today(), by: inspector, text: "Defect recorded via inspection wizard." }] }],
    });
    return id;
  },
  updateDefectStatus(id: string, status: DefectStatus, by: string, note: string) {
    set({
      ...state,
      defects: state.defects.map((d) =>
        d.id === id ? { ...d, status, history: [...d.history, { date: today(), by, text: `Status changed from “${d.status}” to “${status}”.${note ? " " + note : ""}` }] } : d,
      ),
    });
  },
  reset() {
    set(seed);
  },
};
