export interface KhataCustomer {
  id: string;
  name: string;
  phone?: string;
  balance: number; // positive = receivable (udhaar)
  history: { date: string; type: "CREDIT" | "PAYMENT" | "BILL"; amount: number; note: string }[];
}

const KEY = "bolovyapaari.khata.v1";

const SEED: KhataCustomer[] = [
  {
    id: "c1",
    name: "Ramesh Gupta",
    phone: "9876543210",
    balance: 1250,
    history: [{ date: new Date().toISOString(), type: "CREDIT", amount: 1250, note: "Udhaar - atta, chini" }],
  },
  {
    id: "c2",
    name: "Sharma Ji",
    phone: "9123456780",
    balance: 500,
    history: [{ date: new Date().toISOString(), type: "CREDIT", amount: 500, note: "Udhaar" }],
  },
  {
    id: "c3",
    name: "Priya Verma",
    phone: "9988776655",
    balance: -200,
    history: [{ date: new Date().toISOString(), type: "PAYMENT", amount: 200, note: "Jama" }],
  },
];

export function loadKhata(): KhataCustomer[] {
  if (typeof window === "undefined") return SEED;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) {
      window.localStorage.setItem(KEY, JSON.stringify(SEED));
      return SEED;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length) return parsed;
    return SEED;
  } catch {
    return SEED;
  }
}

export function saveKhata(list: KhataCustomer[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function upsertCustomer(list: KhataCustomer[], name: string): KhataCustomer[] {
  const exists = list.find((c) => c.name.toLowerCase() === name.toLowerCase());
  if (exists) return list;
  const newC: KhataCustomer = {
    id: `c${Date.now()}`,
    name,
    balance: 0,
    history: [],
  };
  return [...list, newC];
}

export function addCredit(list: KhataCustomer[], name: string, amount: number, note: string): KhataCustomer[] {
  const updated = upsertCustomer(list, name);
  return updated.map((c) => {
    if (c.name.toLowerCase() !== name.toLowerCase()) return c;
    return {
      ...c,
      balance: c.balance + amount,
      history: [{ date: new Date().toISOString(), type: "CREDIT", amount, note }, ...c.history],
    };
  });
}

export function addPayment(list: KhataCustomer[], name: string, amount: number, note: string): KhataCustomer[] {
  const updated = upsertCustomer(list, name);
  return updated.map((c) => {
    if (c.name.toLowerCase() !== name.toLowerCase()) return c;
    return {
      ...c,
      balance: c.balance - amount,
      history: [{ date: new Date().toISOString(), type: "PAYMENT", amount, note }, ...c.history],
    };
  });
}

export function addBillToKhata(list: KhataCustomer[], name: string, amount: number): KhataCustomer[] {
  // a confirmed bill adds receivable credit
  return addCredit(list, name, amount, "Bill");
}