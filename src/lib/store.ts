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

export interface State {
  projects: Project[];
  inspections: Inspection[];
  defects: Defect[];
}

const seed: State = { projects: [], inspections: [], defects: [] };

let KEY = "streamspell-spall-guest-v2";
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

export function activateWorkspace(next: State, owner: string) {
  KEY = `streamspell-spall-${owner}-v2`;
  loaded = true;
  state = next;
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
