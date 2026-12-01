"use client";
import { useState } from "react";
import { apiRequest } from "@/lib/api";

export default function AdminNotifications() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [targetRole, setTargetRole] = useState("ALL");
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setStatus("");

    try {
      await apiRequest("/notifications", {
        method: "POST",
        body: JSON.stringify({
          title,
          body,
          role: targetRole,
          broadcast: true,
          type: "ANNOUNCEMENT",
        }),
      });
      setStatus(`Broadcast dispatched successfully to: ${targetRole}`);
      setTitle("");
      setBody("");
    } catch (err: any) {
      setStatus(`Error sending broadcast: ${err.message || "Failed"}`);
    }
    setSending(false);
  }

  return (
    <section>
      <div className="mb-8 sm:mb-10 flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            NETWORK DISPATCH
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Broadcast Announcements
          </h1>
        </div>
      </div>

      <div className="max-w-2xl">
        <form
          onSubmit={handleSend}
          className="rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs space-y-5"
        >
          <div>
            <label className="text-[11px] font-semibold tracking-wider uppercase text-[#889088] block mb-1.5">Target Audience</label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-xl border border-[#E6E1D8] bg-[#FAF8F5] px-4 py-3 text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
            >
              <option value="ALL">All Network Members</option>
              <option value="LANDLORD">Property Owners & Landlords</option>
              <option value="CARETAKER">Building Caretakers</option>
              <option value="TENANT">Residents & Tenants</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold tracking-wider uppercase text-[#889088] block mb-1.5">Notification Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Scheduled Infrastructure Maintenance"
              required
              className="w-full rounded-xl border border-[#E6E1D8] bg-[#FAF8F5] px-4 py-3 text-sm text-[#191C19] placeholder-[#889088] focus:border-[#191C19] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold tracking-wider uppercase text-[#889088] block mb-1.5">Announcement Content</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Enter announcement details for recipients…"
              rows={4}
              required
              className="w-full rounded-xl border border-[#E6E1D8] bg-[#FAF8F5] px-4 py-3 text-sm text-[#191C19] placeholder-[#889088] focus:border-[#191C19] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-6 py-3 text-xs font-semibold uppercase tracking-wider hover:bg-black disabled:opacity-50 transition-all shadow-2xs"
          >
            {sending ? "Transmitting…" : "Broadcast Announcement"}
          </button>

          {status && (
            <div className={`p-4 rounded-xl border text-xs font-semibold ${
              status.startsWith("Error")
                ? "border-[#F5C2B8] bg-[#FDF2F0] text-[#C2361C]"
                : "border-[#4E6051]/30 bg-[#4E6051]/10 text-[#4E6051]"
            }`}>
              {status}
            </div>
          )}
        </form>
      </div>
    </section>
  );
}

