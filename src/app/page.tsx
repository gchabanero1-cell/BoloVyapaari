"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Mic, MicOff, Settings, Volume2 } from "lucide-react";
import VoiceConsole from "@/components/VoiceConsole";
import InvoicePreview from "@/components/InvoicePreview";
import KhataLedger from "@/components/KhataLedger";
import { parseCommand, ParsedCommand } from "@/lib/voiceParser";
import { KhataCustomer, loadKhata, saveKhata, addCredit, addPayment, addBillToKhata } from "@/lib/storage";

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [parsed, setParsed] = useState<ParsedCommand | null>(null);
  const [items, setItems] = useState<ParsedCommand["items"]>([]);
  const [customerName, setCustomerName] = useState("Walk-in Customer");
  const [action, setAction] = useState<ParsedCommand["action"]>("BILL");
  const [amount, setAmount] = useState<number | undefined>(undefined);
  const [khata, setKhata] = useState<KhataCustomer[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [openaiKey, setOpenaiKey] = useState("");
  const [wisprKey, setWisprKey] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setKhata(loadKhata());
    try {
      setOpenaiKey(window.localStorage.getItem("bv.openai") || "");
      setWisprKey(window.localStorage.getItem("bv.wispr") || "");
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    saveKhata(khata);
  }, [khata]);

  const handleProcess = useCallback((text: string) => {
    const t = text.trim();
    if (!t) return;
    setTranscript(t);
    const p = parseCommand(t);
    setParsed(p);
    setAction(p.action);
    setCustomerName(p.customerName);
    setItems(p.items);
    setAmount(p.amount);
    setNotice("");
  }, []);

  const handleConfirmSave = useCallback(() => {
    if (action === "BILL") {
      const total = items.reduce((s, it) => s + it.qty * it.rate * (1 + it.gst / 100), 0);
      if (customerName && customerName !== "Walk-in Customer") {
        setKhata((prev) => addBillToKhata(prev, customerName, total));
      }
      setNotice(`Bill saved${customerName !== "Walk-in Customer" ? " to Khata for " + customerName : ""}.`);
    } else if (action === "KHATA_CREDIT") {
      const amt = amount ?? 0;
      if (amt > 0) {
        setKhata((prev) => addCredit(prev, customerName, amt, "Udhaar"));
        setNotice(`Udhaar ₹${amt} added for ${customerName}.`);
      }
    } else if (action === "PAYMENT_RECEIVED") {
      const amt = amount ?? 0;
      if (amt > 0) {
        setKhata((prev) => addPayment(prev, customerName, amt, "Jama"));
        setNotice(`Payment ₹${amt} recorded for ${customerName}.`);
      }
    }
  }, [action, amount, customerName, items]);

  const saveSettings = useCallback(() => {
    try {
      window.localStorage.setItem("bv.openai", openaiKey);
      window.localStorage.setItem("bv.wispr", wisprKey);
    } catch {
      // ignore
    }
    setSettingsOpen(false);
  }, [openaiKey, wisprKey]);

  const totalReceivable = useMemo(
    () => khata.reduce((s, c) => s + (c.balance > 0 ? c.balance : 0), 0),
    [khata]
  );

  return (
    <main className="min-h-screen">
      <header className="bg-emeraldDeep text-white px-4 py-3 flex items-center justify-between shadow">
        <div>
          <h1 className="text-xl font-bold">BoloVyapaari</h1>
          <p className="text-xs opacity-80">Voice-First Billing & Khata for Kirana</p>
        </div>
        <button
          onClick={() => setSettingsOpen(true)}
          className="p-2 rounded-lg hover:bg-white/10"
          aria-label="Settings"
        >
          <Settings size={20} />
        </button>
      </header>

      <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="space-y-4">
          <VoiceConsole
            transcript={transcript}
            onTranscript={setTranscript}
            onProcess={handleProcess}
            notice={notice}
          />
          <KhataLedger customers={khata} totalReceivable={totalReceivable} />
        </section>
        <section>
          <InvoicePreview
            customerName={customerName}
            setCustomerName={setCustomerName}
            items={items}
            setItems={setItems}
            action={action}
            amount={amount}
            setAmount={setAmount}
            onConfirmSave={handleConfirmSave}
          />
        </section>
      </div>

      {settingsOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 no-print" onClick={() => setSettingsOpen(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-semibold mb-4">Settings (optional)</h2>
            <label className="block text-sm mb-1">OpenAI API Key (optional)</label>
            <input
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              placeholder="your_key_here"
              className="w-full border rounded-lg px-3 py-2 mb-3"
            />
            <label className="block text-sm mb-1">Wispr Flow API Key (optional)</label>
            <input
              value={wisprKey}
              onChange={(e) => setWisprKey(e.target.value)}
              placeholder="your_key_here"
              className="w-full border rounded-lg px-3 py-2 mb-4"
            />
            <p className="text-xs text-slate-500 mb-4">
              No keys are required. App works with built-in local Hinglish parser and browser voice.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setSettingsOpen(false)} className="px-4 py-2 rounded-lg border">Cancel</button>
              <button onClick={saveSettings} className="px-4 py-2 rounded-lg bg-emeraldDeep text-white">Save</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
