"use client";

import { KhataCustomer } from "@/lib/storage";

interface Props {
  customers: KhataCustomer[];
  totalReceivable: number;
}

export default function KhataLedger({ customers, totalReceivable }: Props) {
  return (
    <div className="bg-white rounded-xl shadow-soft p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-emeraldDeep">Digital Khata</h2>
        <span className="text-sm font-bold text-saffron">Receivables: ₹{totalReceivable.toFixed(2)}</span>
      </div>
      <div className="space-y-2 max-h-72 overflow-auto">
        {customers.map((c) => (
          <div key={c.id} className="border rounded-lg p-2 text-sm">
            <div className="flex justify-between">
              <span className="font-medium">{c.name}</span>
              <span className={c.balance >= 0 ? "text-red-600 font-semibold" : "text-green-600 font-semibold"}>
                {c.balance >= 0 ? `Udhaar ₹${c.balance.toFixed(2)}` : `Advance ₹${Math.abs(c.balance).toFixed(2)}`}
              </span>
            </div>
            {c.phone && <p className="text-xs text-slate-500">{c.phone}</p>}
            {c.history.length > 0 && (
              <p className="text-xs text-slate-400 mt-1">
                Last: {c.history[0].type} ₹{c.history[0].amount} — {c.history[0].note}
              </p>
            )}
          </div>
        ))}
        {customers.length === 0 && <p className="text-xs text-slate-400">No customers yet.</p>}
      </div>
    </div>
  );
}
