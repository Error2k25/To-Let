"use client";

import { useEffect, useState } from "react";
import { ReceiptModal, type ReceiptData } from "@/components/ReceiptModal";
import { Receipt, PlusCircle } from "lucide-react";
import { apiRequest } from "@/lib/api";

interface RentRecord {
  id: string;
  unitId: string;
  tenantId: string;
  month: string;
  amount: number;
  status: string; // PAID, UNPAID, PARTIAL
  paidAmount: number;
  paidAt: string | null;
}

interface Tenant {
  id: string;
  name: string;
  phone: string;
}

interface Unit {
  id: string;
  unitNumber: string;
}

export default function CaretakerRent() {
  const [records, setRecords] = useState<RentRecord[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(null);
  const [collectingId, setCollectingId] = useState<string | null>(null);
  const [method, setMethod] = useState<string>("CASH");
  const [trxId, setTrxId] = useState<string>("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [rRes, tRes, uRes] = await Promise.all([
        apiRequest<{ items: RentRecord[] }>("/rent?limit=50"),
        apiRequest<{ items: Tenant[] }>("/tenants?limit=50"),
        apiRequest<{ items: Unit[] }>("/units?limit=50"),
      ]);
      setRecords(rRes.items || []);
      setTenants(tRes.items || []);
      setUnits(uRes.items || []);
    } catch {
      setRecords([]);
    }
    setLoading(false);
  }

  async function handleRecordPayment(record: RentRecord) {
    try {
      const tenant = tenants.find((t) => t.id === record.tenantId);
      const unit = units.find((u) => u.id === record.unitId);

      await apiRequest("/payments", {
        method: "POST",
        body: JSON.stringify({
          tenantId: record.tenantId,
          rentRecordId: record.id,
          amount: record.amount,
          method,
          transactionId: method !== "CASH" ? trxId : undefined,
        }),
      });

      // Show receipt
      setActiveReceipt({
        receiptNumber: `REC-${Date.now().toString().slice(-6)}`,
        date: new Date().toISOString(),
        tenantName: tenant?.name || "Tenant",
        unitNumber: unit?.unitNumber || "Unit",
        amount: record.amount,
        method,
        transactionId: trxId || null,
        purpose: "Monthly Rent",
        period: record.month,
      });

      setCollectingId(null);
      setTrxId("");
      loadData();
    } catch (err: any) {
      alert(err.message || "Failed to record rent collection");
    }
  }

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Rent Collection & Receipts</h1>
          <p className="text-muted text-sm mt-1">
            Record cash, bKash, or Nagad rent collections and issue digital receipts to tenants.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-24 rounded-[22px]" />
          ))}
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-[22px] bg-board p-8 border-2 border-ink shadow-[4px_4px_0_var(--ink)] text-center">
          <Receipt className="size-10 text-muted mx-auto mb-2 opacity-50" />
          <p className="text-muted font-medium">No rent records found.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((r) => {
            const tenant = tenants.find((t) => t.id === r.tenantId);
            const unit = units.find((u) => u.id === r.unitId);
            const isPaid = r.status === "PAID";

            return (
              <div
                key={r.id}
                className="rounded-[22px] bg-board p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)] flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg text-ink">
                      {tenant?.name || "Tenant"} · Unit {unit?.unitNumber || "—"}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        isPaid ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted mt-1">
                    Month: {r.month} · Rent Amount: <strong>৳{r.amount.toLocaleString()}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {isPaid ? (
                    <button
                      onClick={() =>
                        setActiveReceipt({
                          receiptNumber: `REC-${r.id.slice(-6).toUpperCase()}`,
                          date: r.paidAt || new Date().toISOString(),
                          tenantName: tenant?.name || "Tenant",
                          unitNumber: unit?.unitNumber,
                          amount: r.amount,
                          method: "CASH / DIGITAL",
                          purpose: "Monthly Rent",
                          period: r.month,
                        })
                      }
                      className="rounded-full border-2 border-ink px-4 py-2 text-xs font-bold hover:bg-ink hover:text-board transition-colors flex items-center gap-1.5"
                    >
                      <Receipt className="size-3.5" /> View Receipt
                    </button>
                  ) : collectingId === r.id ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      <select
                        value={method}
                        onChange={(e) => setMethod(e.target.value)}
                        className="rounded-lg border-2 border-line text-xs px-2.5 py-1.5 bg-bg font-semibold"
                      >
                        <option value="CASH">Cash</option>
                        <option value="BKASH">bKash</option>
                        <option value="NAGAD">Nagad</option>
                      </select>
                      {method !== "CASH" && (
                        <input
                          type="text"
                          placeholder="TrxID"
                          value={trxId}
                          onChange={(e) => setTrxId(e.target.value)}
                          className="rounded-lg border-2 border-line text-xs px-2.5 py-1.5 bg-bg font-mono"
                        />
                      )}
                      <button
                        onClick={() => handleRecordPayment(r)}
                        className="rounded-full bg-accent text-ink px-4 py-1.5 text-xs font-bold hover:bg-ink hover:text-board transition-colors"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => setCollectingId(null)}
                        className="text-xs text-muted font-semibold hover:text-ink"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setCollectingId(r.id)}
                      className="rounded-full bg-accent text-ink px-4 py-2 text-xs font-bold hover:bg-ink hover:text-board transition-colors flex items-center gap-1.5"
                    >
                      <PlusCircle className="size-3.5" /> Record Payment
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ReceiptModal receipt={activeReceipt} onClose={() => setActiveReceipt(null)} />
    </section>
  );
}
