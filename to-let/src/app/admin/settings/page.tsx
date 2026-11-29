"use client";
import { useState } from "react";
import { apiRequest } from "@/lib/api";

export default function AdminSettings() {
  const [cacheClearing, setCacheClearing] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  async function handleClearCache() {
    setCacheClearing(true);
    setStatusMsg("");
    try {
      await apiRequest<{ status: string }>("/admin");
      setStatusMsg("Platform cache refreshed and system synchronized.");
    } catch {
      setStatusMsg("Failed to synchronize with backend.");
    } finally {
      setCacheClearing(false);
    }
  }

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Platform Settings</h1>
      </div>

      <div className="grid gap-6 sm:gap-8 max-w-3xl">
        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-4">
          <h2 className="text-xl font-bold text-ink">System Environment</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-3 rounded-xl bg-bg border border-line">
              <p className="text-muted">Platform Name</p>
              <p className="font-bold text-ink">To-Let (BhaRaKhata)</p>
            </div>
            <div className="p-3 rounded-xl bg-bg border border-line">
              <p className="text-muted">Backend Service</p>
              <p className="font-bold text-ink">Fastify 5 (Docker: 3000)</p>
            </div>
            <div className="p-3 rounded-xl bg-bg border border-line">
              <p className="text-muted">Database Engines</p>
              <p className="font-bold text-ink">PostgreSQL 16 + MongoDB 7.0</p>
            </div>
            <div className="p-3 rounded-xl bg-bg border border-line">
              <p className="text-muted">Cache & Rate Limiting</p>
              <p className="font-bold text-ink">Redis 7-alpine</p>
            </div>
          </div>
        </div>

        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-4">
          <h2 className="text-xl font-bold text-ink">System Maintenance</h2>
          <p className="text-sm text-muted">
            Refresh cached roles, permissions, and query invalidation across the Redis cluster.
          </p>

          <button
            onClick={handleClearCache}
            disabled={cacheClearing}
            className="rounded-full bg-accent text-ink px-6 py-3 font-semibold hover:bg-ink hover:text-board disabled:opacity-50 transition-colors"
          >
            {cacheClearing ? "Refreshing..." : "Flush & Refresh Cache"}
          </button>

          {statusMsg && (
            <p className="text-sm font-semibold text-accent-deep">{statusMsg}</p>
          )}
        </div>
      </div>
    </section>
  );
}
