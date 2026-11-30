"use client";

import { useEffect, useState } from "react";
import { Trash2, Plus, Volume2 } from "lucide-react";
import { InvoiceItem } from "@/lib/voiceParser";

interface Props {
  customerName: string;
  setCustomerName: (v: string) => void;
  items: InvoiceItem[];
  setItems: (v: InvoiceItem[]) => void;
  action: "BILL" | "KHATA_CREDIT" | "PAYMENT_RECEIVED";
  amount: number | undefined;
  setAmount: (v: number | undefined) => void;
  onConfirmSave: () => void;
}

export default function InvoicePreview({
  customerName,
  setCustomerName,
  items,
  setItems,
  action,
  amount,
  setAmount,
  onConfirmSave,
}: Props) {
  const [gstin, setGstin] = useState("27ABCDE1234F1Z5");
  const [invoiceNo, setInvoiceNo] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    setInvoiceNo(`BV-${Math.floor(1000 + Math.random() * 9000)}`);
    setDate(new Date().toLocaleDateString("en-IN"));
  }, []);

  const updateItem = (idx: number, field: keyof InvoiceItem, value: string | number) => {
    setItems(items.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  };

  const removeItem = (idx: number) => {
    setItems(items.filter((_, i) => i !== idx));
  };

  const addItem = () => {
    setItems([
      ...items,
      { id: `manual-${Date.now()}`, name: "Item", qty: 1, unit: "piece", rate: 0, gst: 5 },
    ]);
  };

  const lineTotal = (it: InvoiceItem) => it.qty * it.rate * (1 + it.gst / 100);
  const subtotal = items.reduce((s, it) => s + it.qty * it.rate, 0);
  const gstTotal = items.reduce((s, it) => s + it.qty * it.rate * (it.gst / 100), 0);
  const grandTotal = subtotal + gstTotal;
  const cgst = gstTotal / 2;
  const sgst = gstTotal / 2;

  const readback = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      const u = new SpeechSynthesisUtterance(`Total bill ${Math.round(grandTotal)} rupaye hua`);
      u.lang = "hi-IN";
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch {
      // ignore
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-soft p-4 space-y-3">
      <div id="invoice-print" className="space-y-3">
        <div className="text-center border-b pb-2">
          <h2 className="text-lg font-bold text-emeraldDeep">BoloVyapaari Store</h2>
          <p className="text-xs text-slate-500">GSTIN: <input value={gstin} onChange={(e) => setGstin(e.target.value)} className="border-b border-dashed text-xs w-40" /></p>
        </div>
        <div className="flex justify-between text-xs text-slate-600">
          <span>Invoice #: {invoiceNo}</span>
          <span>Date: {date}</span>
        </div>
        <div className="text-sm">
          <span className="font-medium">Customer: </span>
          <input
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="border-b border-dashed text-sm w-48"
          />
        </div>

        {action !== "BILL" && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 text-sm">
            <span className="font-medium">{action === "KHATA_CREDIT" ? "Udhaar (Credit)" : "Payment (Jama)"}: </span>
            <input
              type="number"
              value={amount ?? ""}
              onChange={(e) => setAmount(e.target.value ? parseFloat(e.target.value) : undefined)}
              className="border rounded px-2 py-1 w-24"
            />
            <span className="ml-1 text-xs text-slate-500">₹</span>
          </div>
        )}

        <table className="w-full text-xs border">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-1 text-left">Item</th>
              <th className="p-1">Qty</th>
              <th className="p-1">Unit</th>
              <th className="p-1">Rate</th>
              <th className="p-1">GST%</th>
              <th className="p-1 text-right">Amt</th>
              <th className="p-1 no-print"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, idx) => (
              <tr key={it.id} className="border-t">
                <td className="p-1">
                  <input value={it.name} onChange={(e) => updateItem(idx, "name", e.target.value)} className="w-full border rounded px-1" />
                </td>
                <td className="p-1">
                  <input type="number" value={it.qty} onChange={(e) => updateItem(idx, "qty", parseFloat(e.target.value) || 0)} className="w-12 border rounded px-1" />
                </td>
                <td className="p-1">
                  <input value={it.unit} onChange={(e) => updateItem(idx, "unit", e.target.value)} className="w-14 border rounded px-1" />
                </td>
                <td className="p-1">
                  <input type="number" value={it.rate} onChange={(e) => updateItem(idx, "rate", parseFloat(e.target.value) || 0)} className="w-16 border rounded px-1" />
                </td>
                <td className="p-1">
                  <input type="number" value={it.gst} onChange={(e) => updateItem(idx, "gst", parseFloat(e.target.value) || 0)} className="w-12 border rounded px-1" />
                </td>
                <td className="p-1 text-right">₹{lineTotal(it).toFixed(2)}</td>
                <td className="p-1 no-print">
                  <button onClick={() => removeItem(idx)} className="text-red-500"><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={7} className="p-2 text-center text-slate-400 text-xs">No items. Speak or add manually.</td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="flex justify-end">
          <button onClick={addItem} className="no-print text-xs flex items-center gap-1 text-emeraldDeep">
            <Plus size={14} /> Add item
          </button>
        </div>

        <div className="text-sm space-y-1 border-t pt-2">
          <div className="flex justify-between"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
          <div className="flex justify-between"><span>CGST</span><span>₹{cgst.toFixed(2)}</span></div>
          <div className="flex justify-between"><span>SGST</span><span>₹{sgst.toFixed(2)}</span></div>
          <div className="flex justify-between font-bold text-emeraldDeep"><span>Grand Total</span><span>₹{grandTotal.toFixed(2)}</span></div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 no-print">
        <button onClick={onConfirmSave} className="px-4 py-2 rounded-lg bg-emeraldDeep text-white text-sm font-medium">
          Confirm & Save
        </button>
        <button onClick={() => window.print()} className="px-4 py-2 rounded-lg border text-sm font-medium">
          Print / Save PDF
        </button>
        <button onClick={readback} className="px-4 py-2 rounded-lg border text-sm font-medium flex items-center gap-1">
          <Volume2 size={14} /> Bill Sunayein
        </button>
      </div>
    </div>
  );
}
