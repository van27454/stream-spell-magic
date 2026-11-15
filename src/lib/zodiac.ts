export interface SignDetail { sign: string; dates: string; element: "Fire" | "Earth" | "Air" | "Water"; modality: "Cardinal" | "Fixed" | "Mutable"; ruler: string; gifts: string; growth: string; start: [number, number] }

export const SIGN_DETAILS: SignDetail[] = [
  { sign: "Aries", dates: "Mar 21 – Apr 19", element: "Fire", modality: "Cardinal", ruler: "Mars", gifts: "Courage, initiative, honesty", growth: "Patience, follow-through", start: [3, 21] },
  { sign: "Taurus", dates: "Apr 20 – May 20", element: "Earth", modality: "Fixed", ruler: "Venus", gifts: "Steadiness, loyalty, sensuality", growth: "Flexibility, letting go", start: [4, 20] },
  { sign: "Gemini", dates: "May 21 – Jun 20", element: "Air", modality: "Mutable", ruler: "Mercury", gifts: "Curiosity, wit, connection", growth: "Focus, depth", start: [5, 21] },
  { sign: "Cancer", dates: "Jun 21 – Jul 22", element: "Water", modality: "Cardinal", ruler: "The Moon", gifts: "Care, intuition, memory", growth: "Boundaries, openness", start: [6, 21] },
  { sign: "Leo", dates: "Jul 23 – Aug 22", element: "Fire", modality: "Fixed", ruler: "The Sun", gifts: "Warmth, generosity, creativity", growth: "Humility, listening", start: [7, 23] },
  { sign: "Virgo", dates: "Aug 23 – Sep 22", element: "Earth", modality: "Mutable", ruler: "Mercury", gifts: "Precision, service, discernment", growth: "Self-kindness, ease", start: [8, 23] },
  { sign: "Libra", dates: "Sep 23 – Oct 22", element: "Air", modality: "Cardinal", ruler: "Venus", gifts: "Fairness, grace, partnership", growth: "Decisiveness, self-trust", start: [9, 23] },
  { sign: "Scorpio", dates: "Oct 23 – Nov 21", element: "Water", modality: "Fixed", ruler: "Pluto & Mars", gifts: "Depth, loyalty, resilience", growth: "Trust, release", start: [10, 23] },
  { sign: "Sagittarius", dates: "Nov 22 – Dec 21", element: "Fire", modality: "Mutable", ruler: "Jupiter", gifts: "Optimism, adventure, wisdom", growth: "Commitment, tact", start: [11, 22] },
  { sign: "Capricorn", dates: "Dec 22 – Jan 19", element: "Earth", modality: "Cardinal", ruler: "Saturn", gifts: "Discipline, ambition, reliability", growth: "Rest, softness", start: [12, 22] },
  { sign: "Aquarius", dates: "Jan 20 – Feb 18", element: "Air", modality: "Fixed", ruler: "Uranus & Saturn", gifts: "Vision, originality, community", growth: "Closeness, emotional warmth", start: [1, 20] },
  { sign: "Pisces", dates: "Feb 19 – Mar 20", element: "Water", modality: "Mutable", ruler: "Neptune & Jupiter", gifts: "Empathy, imagination, faith", growth: "Grounding, clear limits", start: [2, 19] },
];

export function signFromBirthday(month: number, day: number): SignDetail {
  const v = month * 100 + day;
  let found = SIGN_DETAILS[9]!; // Capricorn covers Dec 22 – Jan 19
  for (const s of SIGN_DETAILS) if (s.sign !== "Capricorn" && s.start[0] * 100 + s.start[1] <= v) {
    if (found.sign === "Capricorn" || s.start[0] * 100 + s.start[1] > found.start[0] * 100 + found.start[1]) found = s;
  }
  if (v >= 1222 || v < 120) return SIGN_DETAILS[9]!;
  return found;
}

export function moonPhase(d = new Date()): { name: string; age: number } {
  const age = ((d.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000) % 29.530588;
  const a = age < 0 ? age + 29.530588 : age;
  const names = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"];
  return { name: names[Math.floor((a / 29.530588) * 8 + 0.5) % 8]!, age: Math.round(a) };
}

const THEMES = ["Rest before you are tired", "Say the kind, honest thing", "Finish one small task fully", "Notice what brings you energy", "Reach out to someone you miss", "Clear one corner of clutter", "Let a plan stay unfinished for now", "Trust a quiet first instinct", "Ask for help without apologising", "Celebrate a small win", "Spend ten minutes outside", "Write down what you are grateful for"];
const COLOURS = ["Gold", "Violet", "Silver", "Rose", "Deep blue", "Emerald", "Ivory"];

/** Deterministic daily theme per sign — same for everyone on a given day. */
export function dailyFocus(sign: string, d = new Date()) {
  const day = Math.floor(d.getTime() / 86400000);
  const idx = SIGN_DETAILS.findIndex((s) => s.sign === sign);
  const h = (day * 31 + idx * 17) >>> 0;
  return { theme: THEMES[h % THEMES.length]!, colour: COLOURS[(h >> 2) % COLOURS.length]!, number: (h % 9) + 1 };
}
