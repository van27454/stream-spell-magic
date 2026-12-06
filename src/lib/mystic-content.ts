export const SITE = { name: "Streamspell", email: "streamspell@pm.me" };

export interface Service {
  slug: "love" | "prosperity" | "luck" | "life-path" | "future";
  title: string;
  kicker: string;
  summary: string;
  intro: string;
  symbol: string;
  offerings: { name: string; duration: string; price: number; currency?: string; desc: string }[];
  themes: string[];
}

export const RECONCILIATION_SPELL = {
  name: "Reconciliation Spell — Bring Back Your Ex",
  duration: "Timing agreed before booking",
  price: 50,
  currency: "USD",
  desc: "A symbolic spell for those hoping to reconnect with an ex-wife, husband or boyfriend. Focused on your intention for reconciliation, while respecting the other person's choices and boundaries. No reunion or result is guaranteed.",
};

export const SERVICES: Service[] = [
  {
    slug: "love", title: "Love & Relationships", kicker: "Venus · The Heart", symbol: "♀",
    summary: "Readings and reflective rituals for attraction, connection, healing and clarity in love.",
    intro: "Whether you are opening your heart to someone new, tending a long partnership, or releasing what has ended, a love reading offers a quiet space to see your patterns clearly and choose with intention.",
    themes: ["New connections", "Partnership harmony", "Healing after heartbreak", "Self-love and boundaries"],
    offerings: [
      RECONCILIATION_SPELL,
      { name: "Heart Reading", duration: "45 min", price: 85, desc: "A tarot and symbol reading focused on one relationship question." },
      { name: "Venus Ritual Consultation", duration: "75 min", price: 140, desc: "A guided intention ritual with a personalised candle and journaling practice to take home." },
      { name: "Relationship Constellation", duration: "90 min", price: 180, desc: "A deeper session exploring the patterns you bring into love, with a written summary." },
    ],
  },
  {
    slug: "prosperity", title: "Prosperity", kicker: "Jupiter · Abundance", symbol: "♃",
    summary: "Intention work and readings on abundance, career direction and your relationship with wealth.",
    intro: "Prosperity work is not a promise of money — it is a practice of clarity. We explore your beliefs about worth and abundance and set grounded intentions for the season ahead.",
    themes: ["Career crossroads", "Abundance mindset", "Business beginnings", "Releasing scarcity"],
    offerings: [
      { name: "Abundance Reading", duration: "45 min", price: 85, desc: "Tarot and numerology focused on work, value and direction." },
      { name: "Jupiter Intention Ritual", duration: "75 min", price: 140, desc: "A seasonal intention ceremony with a written ritual to repeat at each new moon." },
    ],
  },
  {
    slug: "luck", title: "Luck & Fortune", kicker: "Fortuna · The Wheel", symbol: "☸",
    summary: "Fortune readings on timing, opportunity and the turning of the wheel.",
    intro: "The Wheel of Fortune reminds us that everything turns. These readings look at timing and opportunity so you can meet the cycles of your life with awareness rather than anxiety.",
    themes: ["Timing and cycles", "Recognising opportunity", "Fresh starts", "Letting go of stuck energy"],
    offerings: [
      { name: "Wheel of Fortune Reading", duration: "30 min", price: 60, desc: "A focused reading on the season ahead and its themes." },
      { name: "Fortune Cleansing Ritual", duration: "60 min", price: 120, desc: "A symbolic release and renewal ritual with salt, smoke and intention." },
    ],
  },
  {
    slug: "life-path", title: "Life Path", kicker: "Saturn · The Way", symbol: "♄",
    summary: "Numerology and astrology readings that illuminate purpose, gifts and the lessons of your path.",
    intro: "Your birth date and chart can be read as a map of themes — gifts to lean into and lessons that return until they are learned. A life path reading is a mirror for purpose and direction.",
    themes: ["Purpose and vocation", "Life path number", "Saturn return", "Major transitions"],
    offerings: [
      { name: "Life Path Numerology", duration: "60 min", price: 110, desc: "Your core numbers and what they suggest about your gifts and challenges." },
      { name: "Natal Chart Reading", duration: "90 min", price: 180, desc: "A complete astrological reading with a recorded session and written highlights." },
    ],
  },
  {
    slug: "future", title: "Family & Future", kicker: "The Moon · Lineage", symbol: "☾",
    summary: "Readings on family bonds, home, ancestry and the chapters still to come.",
    intro: "Family shapes us long before we can choose. These readings honour lineage, home and belonging, and look gently towards the future you wish to build with the people you love.",
    themes: ["Family harmony", "Home and belonging", "Ancestral reflection", "Planning the next chapter"],
    offerings: [
      { name: "Family Harmony Reading", duration: "45 min", price: 85, desc: "A reading on one family relationship or dynamic." },
      { name: "Ancestral Reflection Ritual", duration: "75 min", price: 140, desc: "A guided remembrance ritual to honour those who came before." },
      { name: "Year Ahead Forecast", duration: "60 min", price: 120, desc: "A twelve-month reading with themes for each season." },
    ],
  },
];

export const TIERS = [
  { name: "Seeker", price: 0, period: "free", perks: ["Monthly Oracle Forecast", "Mystical Journal articles", "Moon calendar reminders"], cta: "Join free" },
  { name: "Initiate", price: 19, period: "per month", perks: ["Everything in Seeker", "Weekly personal card pull", "Digital ritual library", "10% off all sessions"], cta: "Become an Initiate", featured: true },
  { name: "Inner Circle", price: 49, period: "per month", perks: ["Everything in Initiate", "One 30-minute reading each month", "Live new-moon circles", "Priority booking"], cta: "Enter the Inner Circle" },
];

export const FORECASTS = [
  { sign: "Aries", glyph: "♈", text: "A month for beginnings. Act on the idea you keep returning to, but finish one thing before starting three." },
  { sign: "Taurus", glyph: "♉", text: "Slow, steady tending rewards you. Revisit your budget and your rest with equal care." },
  { sign: "Gemini", glyph: "♊", text: "Conversations open doors. Say the honest thing kindly and listen for what is not said." },
  { sign: "Cancer", glyph: "♋", text: "Home asks for attention. Small rituals of care rebuild a sense of safety." },
  { sign: "Leo", glyph: "♌", text: "Your light is noticed. Share credit generously and let collaboration lift you." },
  { sign: "Virgo", glyph: "♍", text: "Clear the clutter — physical and mental. Space invites clarity." },
  { sign: "Libra", glyph: "♎", text: "Balance returns through boundaries. A 'no' now protects a better 'yes' later." },
  { sign: "Scorpio", glyph: "♏", text: "Something ends so something truer can begin. Let the release be gentle." },
  { sign: "Sagittarius", glyph: "♐", text: "Curiosity is your compass. Learn something new purely for the joy of it." },
  { sign: "Capricorn", glyph: "♑", text: "Long work shows early fruit. Pause to acknowledge how far you have come." },
  { sign: "Aquarius", glyph: "♒", text: "Community nourishes you. Reach out to the friend you have been thinking of." },
  { sign: "Pisces", glyph: "♓", text: "Dreams are vivid. Keep a notebook by the bed and trust your intuition, gently." },
];

export const POSTS = [
  { slug: "new-moon-intentions", title: "How to Set New Moon Intentions That Actually Feel Like Yours", tag: "Rituals", read: "6 min", excerpt: "A simple, unhurried practice for the darkest night of the lunar cycle — and why smaller intentions often work better." },
  { slug: "reading-the-wheel", title: "The Wheel of Fortune: Reading Cycles, Not Predicting Outcomes", tag: "Tarot", read: "8 min", excerpt: "What the tenth card of the Major Arcana teaches about timing, change and the grace of letting go." },
  { slug: "life-path-numbers", title: "Your Life Path Number, Explained Without the Jargon", tag: "Numerology", read: "7 min", excerpt: "How to calculate it, what each number traditionally symbolises, and how to hold it lightly." },
  { slug: "candle-colours", title: "A Quiet Guide to Candle Colours and Their Traditional Meanings", tag: "Symbolism", read: "5 min", excerpt: "Gold, violet, white and rose — the symbolism behind the colours used in intention rituals." },
];

export const FAQS = [
  { q: "What happens during a reading?", a: "Sessions take place by secure video call. Your practitioner begins with a short grounding, invites your question, and works with the tools suited to it — tarot, astrology, numerology or ritual. You will receive a short written summary afterwards." },
  { q: "Can a reading predict exactly what will happen?", a: "No. Readings are a tool for reflection and perspective. No result is guaranteed, and we never claim certainty about the future." },
  { q: "Are your services a substitute for professional advice?", a: "No. Spiritual services do not replace medical, psychological, legal, financial or other professional advice. For medical, addiction, fertility or legal concerns, please consult a qualified professional." },
  { q: "How do I reschedule or cancel?", a: "You can reschedule or cancel free of charge up to 24 hours before your session. Within 24 hours, sessions can be moved once." },
  { q: "Is my information private?", a: "Yes. What you share in a session stays between you and your practitioner. We never sell personal information. See our Privacy Policy for details." },
  { q: "Do you offer gift sessions?", a: "Yes — write to us and we will arrange a gift note for any session or membership." },
];

export const SAFETY_NOTICES = [
  "Spiritual services are offered for entertainment, reflection, cultural, and personal-belief purposes.",
  "No result is guaranteed.",
  "Spiritual services do not replace medical, psychological, legal, financial, or professional advice.",
  "Do not use predictions as a substitute for professional financial or betting advice.",
  "For medical, addiction, fertility, or legal concerns, consult an appropriately qualified professional.",
];
