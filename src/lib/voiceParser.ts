export type ActionType = "BILL" | "KHATA_CREDIT" | "PAYMENT_RECEIVED";

export interface InvoiceItem {
  id: string;
  name: string;
  qty: number;
  unit: string;
  rate: number;
  gst: number; // percent
}

export interface ParsedCommand {
  action: ActionType;
  customerName: string;
  items: InvoiceItem[];
  amount?: number; // for khata/payment
  raw: string;
}

// ---------- Number words ----------
const NUMBER_WORDS: Record<string, number> = {
  ek: 1,
  one: 1,
  do: 2,
  two: 2,
  teen: 3,
  three: 3,
  chaar: 4,
  char: 4,
  four: 4,
  paanch: 5,
  panch: 5,
  five: 5,
  chhah: 6,
  chhe: 6,
  six: 6,
  saat: 7,
  seven: 7,
  aath: 8,
  eight: 8,
  nau: 9,
  nine: 9,
  das: 10,
  ten: 10,
  aadha: 0.5,
  half: 0.5,
  sawa: 1.25,
  dedh: 1.5,
  dhai: 2.5,
  sau: 100,
  hazaar: 1000,
  hazar: 1000,
  thousand: 1000,
};

function toNumber(tok: string): number | null {
  const t = tok.toLowerCase().trim();
  if (/^\d+(\.\d+)?$/.test(t)) return parseFloat(t);
  if (NUMBER_WORDS[t] !== undefined) return NUMBER_WORDS[t];
  return null;
}

// ---------- Unit normalization ----------
const UNIT_MAP: Record<string, string> = {
  kg: "kg",
  kilo: "kg",
  kilogram: "kg",
  kilograms: "kg",
  g: "gram",
  gram: "gram",
  grams: "gram",
  gm: "gram",
  packet: "packet",
  pkt: "packet",
  packets: "packet",
  litre: "litre",
  liter: "litre",
  ltr: "litre",
  liters: "litre",
  litres: "litre",
  piece: "piece",
  pieces: "piece",
  pcs: "piece",
  pc: "piece",
  nos: "piece",
};

function normUnit(tok: string): string | null {
  return UNIT_MAP[tok.toLowerCase().replace(/\.$/, "")] || null;
}

// ---------- Catalog ----------
interface CatalogEntry {
  name: string; // display
  aliases: string[]; // lower-case multi-word
  rate: number;
  gst: number;
}

const CATALOG: CatalogEntry[] = [
  { name: "Chini (Sugar)", aliases: ["chini", "sugar", "cheeni"], rate: 42, gst: 5 },
  { name: "Atta (Wheat Flour)", aliases: ["atta", "wheat flour", "gehun atta"], rate: 38, gst: 5 },
  { name: "Basmati Chawal", aliases: ["basmati chawal", "basmati rice", "basmati"], rate: 120, gst: 5 },
  { name: "Chawal (Rice)", aliases: ["chawal", "rice"], rate: 60, gst: 5 },
  { name: "Toor Dal", aliases: ["toor dal", "arhar dal", "toor"], rate: 110, gst: 5 },
  { name: "Moong Dal", aliases: ["moong dal", "moong"], rate: 105, gst: 5 },
  { name: "Masoor Dal", aliases: ["masoor dal", "masoor"], rate: 95, gst: 5 },
  { name: "Chana Dal", aliases: ["chana dal", "chana"], rate: 85, gst: 5 },
  { name: "Tel (Cooking Oil)", aliases: ["tel", "oil", "cooking oil"], rate: 150, gst: 5 },
  { name: "Tata Namak", aliases: ["tata namak", "tata salt"], rate: 24, gst: 0 },
  { name: "Namak (Salt)", aliases: ["namak", "salt"], rate: 20, gst: 0 },
  { name: "Chai Patti", aliases: ["chai patti", "tea leaves", "chai", "tea"], rate: 260, gst: 5 },
  { name: "Doodh (Milk)", aliases: ["doodh", "milk"], rate: 60, gst: 0 },
  { name: "Maggi", aliases: ["maggi", "maggi noodles"], rate: 14, gst: 12 },
  { name: "Biscuit", aliases: ["biscuit", "biscuits", "parle", "parle-g"], rate: 10, gst: 18 },
  { name: "Sabun (Soap)", aliases: ["sabun", "soap"], rate: 40, gst: 18 },
  { name: "Shampoo", aliases: ["shampoo"], rate: 8, gst: 18 },
  { name: "Toothpaste", aliases: ["toothpaste", "colgate", "dant manjan"], rate: 95, gst: 18 },
  { name: "Detergent", aliases: ["detergent", "surf", "rin", "tide", "washing powder"], rate: 120, gst: 18 },
  { name: "Aata Besan", aliases: ["besan"], rate: 80, gst: 5 },
  { name: "Maida", aliases: ["maida"], rate: 45, gst: 5 },
  { name: "Suji (Semolina)", aliases: ["suji", "sooji", "semolina", "rava"], rate: 50, gst: 5 },
  { name: "Poha", aliases: ["poha"], rate: 55, gst: 5 },
  { name: "Cornflakes", aliases: ["cornflakes"], rate: 180, gst: 12 },
  { name: "Oats", aliases: ["oats"], rate: 160, gst: 12 },
  { name: "Honey", aliases: ["honey", "shahad"], rate: 220, gst: 5 },
  { name: "Ghee", aliases: ["ghee"], rate: 520, gst: 5 },
  { name: "Butter", aliases: ["butter", "makhan"], rate: 55, gst: 5 },
  { name: "Paneer", aliases: ["paneer"], rate: 320, gst: 0 },
  { name: "Dahi (Curd)", aliases: ["dahi", "curd", "yogurt"], rate: 60, gst: 0 },
  { name: "Eggs", aliases: ["egg", "eggs", "ande"], rate: 7, gst: 0 },
  { name: "Onion", aliases: ["pyaaz", "onion", "pyaz"], rate: 40, gst: 0 },
  { name: "Potato", aliases: ["aloo", "potato"], rate: 30, gst: 0 },
  { name: "Tomato", aliases: ["tamatar", "tomato"], rate: 40, gst: 0 },
  { name: "Green Chilli", aliases: ["hari mirch", "green chilli", "mirch"], rate: 60, gst: 0 },
  { name: "Ginger", aliases: ["adrak", "ginger"], rate: 120, gst: 0 },
  { name: "Garlic", aliases: ["lahsun", "garlic"], rate: 150, gst: 0 },
  { name: "Coriander", aliases: ["dhaniya", "coriander"], rate: 20, gst: 0 },
  { name: "Cumin", aliases: ["jeera", "cumin"], rate: 400, gst: 5 },
  { name: "Turmeric", aliases: ["haldi", "turmeric"], rate: 200, gst: 5 },
  { name: "Red Chilli Powder", aliases: ["lal mirch", "red chilli"], rate: 220, gst: 5 },
  { name: "Rice Bran Oil", aliases: ["rice bran oil"], rate: 140, gst: 5 },
  { name: "Mustard Oil", aliases: ["sarson tel", "mustard oil"], rate: 160, gst: 5 },
  { name: "Coconut Oil", aliases: ["coconut oil", "nariyal tel"], rate: 200, gst: 5 },
  { name: "Vinegar", aliases: ["vinegar"], rate: 60, gst: 12 },
  { name: "Soy Sauce", aliases: ["soy sauce"], rate: 80, gst: 12 },
  { name: "Ketchup", aliases: ["ketchup", "tomato sauce"], rate: 110, gst: 12 },
  { name: "Mayonnaise", aliases: ["mayonnaise", "mayo"], rate: 120, gst: 12 },
  { name: "Peanut Butter", aliases: ["peanut butter"], rate: 250, gst: 12 },
  { name: "Jam", aliases: ["jam"], rate: 140, gst: 12 },
];

// Build alias list sorted by token length desc
interface AliasEntry {
  tokens: string[];
  entry: CatalogEntry;
}
const ALIASES: AliasEntry[] = [];
for (const entry of CATALOG) {
  for (const a of entry.aliases) {
    ALIASES.push({ tokens: a.toLowerCase().split(/\s+/), entry });
  }
}
ALIASES.sort((a, b) => b.tokens.length - a.tokens.length || b.tokens.join(" ").length - a.tokens.join(" ").length);

const STOP_WORDS = new Set([
  "ko", "ke", "ka", "ki", "ne", "se", "mein", "me", "aur", "and", "the", "a", "an",
  "bill", "bana", "do", "karo", "kar", "ji", "rupaye", "rupees", "rs", "rp", "₹",
  "likh", "udhaar", "jama", "paid", "payment", "balance", "update", "ka", "ki",
  "packet", "packets", "kilo", "kilos", "litre", "litres", "gram", "grams", "piece", "pieces",
  "ek", "do", "teen",
]);

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[.,!?;:()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokensOf(text: string): string[] {
  return text.split(" ").filter(Boolean);
}

function detectAction(text: string): ActionType {
  const t = text.toLowerCase();
  if (/\b(udhaar|likh do|baaki|khata)\b/.test(t) && !/\bbill\b/.test(t)) {
    // amount-only khata credit
    if (/\b(jama|diye|paid|payment)\b/.test(t)) return "PAYMENT_RECEIVED";
    return "KHATA_CREDIT";
  }
  if (/\b(jama|diye|paid|payment)\b/.test(t) && !/\bbill\b/.test(t)) {
    return "PAYMENT_RECEIVED";
  }
  return "BILL";
}

function extractCustomerName(text: string): string {
  const t = normalizeText(text);
  // "X ko", "X ne", "X ke khata"
  const patterns = [
    /^([a-z]+(?:\s+[a-z]+)?)\s+ko\b/,
    /^([a-z]+(?:\s+[a-z]+)?)\s+ne\b/,
    /^([a-z]+(?:\s+[a-z]+)?)\s+ke\s+khata\b/,
    /^([a-z]+)\s+ji\b/,
  ];
  for (const p of patterns) {
    const m = t.match(p);
    if (m) {
      const name = m[1].trim();
      if (name && !STOP_WORDS.has(name.split(" ")[0])) {
        return name
          .split(" ")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");
      }
    }
  }
  // "X ji ke khata"
  const m2 = t.match(/^([a-z]+)\s+ji\b/);
  if (m2) {
    return m2[1].charAt(0).toUpperCase() + m2[1].slice(1) + " Ji";
  }
  return "Walk-in Customer";
}

function extractAmount(text: string): number | undefined {
  const t = normalizeText(text);
  const m = t.match(/(\d+(?:\.\d+)?)\s*(?:rupaye|rupees|rs|rp|₹)/);
  if (m) return parseFloat(m[1]);
  // hindi number word before rupaye
  const m2 = t.match(/([a-z]+)\s*(?:rupaye|rupees|rs|rp|₹)/);
  if (m2 && toNumber(m2[1]) !== null) return toNumber(m2[1]) as number;
  // fallback: if no items, take first number
  return undefined;
}

export function parseCommand(input: string): ParsedCommand {
  const raw = input;
  const text = normalizeText(input);
  const tokens = tokensOf(text);

  // convert number words to digits in a parallel array for easier parsing
  const numTokens = tokens.map((t) => {
    const n = toNumber(t);
    return n !== null ? String(n) : t;
  });

  const action = detectAction(text);

  // customer name
  let customerName = "Walk-in Customer";
  if (action !== "BILL") {
    const cn = extractCustomerName(text);
    if (cn && cn !== "Walk-in Customer") customerName = cn;
  } else {
    // if a name appears before "ko", still capture? For bill sample "Ramesh ko ... bill bana do"
    const cn = extractCustomerName(text);
    if (cn && cn !== "Walk-in Customer") customerName = cn;
  }

  // items extraction
  const used = new Array(tokens.length).fill(false);
  const items: InvoiceItem[] = [];

  // helper to check alias at position
  function matchAliasAt(i: number): AliasEntry | null {
    for (const ae of ALIASES) {
      const len = ae.tokens.length;
      if (i + len > tokens.length) continue;
      let ok = true;
      for (let k = 0; k < len; k++) {
        if (used[i + k]) { ok = false; break; }
        if (tokens[i + k] !== ae.tokens[k]) { ok = false; break; }
      }
      if (ok) return ae;
    }
    return null;
  }

  for (let i = 0; i < tokens.length; i++) {
    if (used[i]) continue;
    const ae = matchAliasAt(i);
    if (!ae) continue;
    const len = ae.tokens.length;
    // determine qty & unit
    let qty = 1;
    let unit = "piece";
    // look backward: ... qty unit item  OR qty item
    // pattern: qty unit item
    if (i >= 2) {
      const u = normUnit(tokens[i - 1]);
      const q = toNumber(numTokens[i - 2]);
      if (u && q !== null) {
        qty = q;
        unit = u;
        used[i - 2] = true;
        used[i - 1] = true;
      } else {
        const q2 = toNumber(numTokens[i - 1]);
        if (q2 !== null && !normUnit(tokens[i - 1])) {
          qty = q2;
          used[i - 1] = true;
          // unit maybe after? check forward
        }
      }
    } else if (i === 1) {
      const q = toNumber(numTokens[i - 1]);
      if (q !== null) {
        qty = q;
        used[i - 1] = true;
      }
    }
    // forward unit if not set from backward and qty present
    if (unit === "piece" && i + len < tokens.length) {
      // if qty was found backward without unit, look forward for unit
      const fwdUnit = normUnit(tokens[i + len]);
      if (fwdUnit) {
        unit = fwdUnit;
        used[i + len] = true;
      }
    }
    // if item itself followed by number+unit (item qty unit)
    if (qty === 1 && i + len < tokens.length) {
      const qf = toNumber(numTokens[i + len]);
      if (qf !== null) {
        qty = qf;
        used[i + len] = true;
        if (i + len + 1 < tokens.length) {
          const uf = normUnit(tokens[i + len + 1]);
          if (uf) {
            unit = uf;
            used[i + len + 1] = true;
          }
        }
      }
    }
    // default unit by item? keep piece if none
    // if unit still piece but item is weighted, guess from catalog? no.

    // mark alias used
    for (let k = 0; k < len; k++) used[i + k] = true;

    items.push({
      id: `${ae.entry.name}-${items.length}`,
      name: ae.entry.name,
      qty,
      unit,
      rate: ae.entry.rate,
      gst: ae.entry.gst,
    });
  }

  // amount for khata/payment
  let amount: number | undefined;
  if (action !== "BILL" || items.length === 0) {
    const a = extractAmount(text);
    if (a !== undefined) amount = a;
    // if no items and a number exists, use first number
    if (amount === undefined && items.length === 0) {
      for (const t of numTokens) {
        const n = parseFloat(t);
        if (!isNaN(n)) { amount = n; break; }
      }
    }
  }

  // if BILL but no items parsed, maybe amount-only? leave items empty

  // default customer for walk-in stays
  if (customerName === "Walk-in Customer" && action !== "BILL") {
    // try extract again
    const cn = extractCustomerName(text);
    if (cn !== "Walk-in Customer") customerName = cn;
  }

  return { action, customerName, items, amount, raw };
}
