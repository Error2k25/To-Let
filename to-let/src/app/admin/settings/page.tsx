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
      <div className="mb-8 sm:mb-10 flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            INFRASTRUCTURE CONFIGURATION
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Platform Settings
          </h1>
        </div>
      </div>

      <div className="grid gap-6 sm:gap-8 max-w-3xl">
        <div className="rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs space-y-5">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
              SYSTEM TOPOLOGY
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">
              Deployment Environment
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E6E1D8]">
              <p className="text-[10px] font-semibold tracking-wider uppercase text-[#889088]">Platform Suite</p>
              <p className="mt-1 font-semibold text-sm text-[#191C19]">Tolet Atelier</p>
            </div>
            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E6E1D8]">
              <p className="text-[10px] font-semibold tracking-wider uppercase text-[#889088]">Backend Engine</p>
              <p className="mt-1 font-semibold text-sm text-[#191C19]">Fastify 5 (Docker: 3000)</p>
            </div>
            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E6E1D8]">
              <p className="text-[10px] font-semibold tracking-wider uppercase text-[#889088]">Database Engines</p>
              <p className="mt-1 font-semibold text-sm text-[#191C19]">PostgreSQL 16 + MongoDB 7.0</p>
            </div>
            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E6E1D8]">
              <p className="text-[10px] font-semibold tracking-wider uppercase text-[#889088]">Cache Cluster</p>
              <p className="mt-1 font-semibold text-sm text-[#191C19]">Redis 7-alpine</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs space-y-5">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
              DATA SYNC & PURGE
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">
              System Synchronization
            </h2>
          </div>
          <p className="text-xs text-[#586058] leading-relaxed">
            Refresh cached roles, tenant permissions, and query invalidation across the distributed Redis cluster.
          </p>

          <button
            onClick={handleClearCache}
            disabled={cacheClearing}
            className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-6 py-3 text-xs font-semibold uppercase tracking-wider hover:bg-black disabled:opacity-50 transition-all shadow-2xs"
          >
            {cacheClearing ? "Synchronizing Cluster…" : "Flush & Refresh Cache"}
          </button>

          {statusMsg && (
            <div className="p-4 rounded-xl border border-[#4E6051]/30 bg-[#4E6051]/10 text-xs font-semibold text-[#4E6051]">
              {statusMsg}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
