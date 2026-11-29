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
      setStatus(`Broadcast sent successfully to: ${targetRole}`);
      setTitle("");
      setBody("");
    } catch (err: any) {
      setStatus(`Error sending broadcast: ${err.message || "Failed"}`);
    }
    setSending(false);
  }

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Broadcast Notifications</h1>
      </div>

      <div className="max-w-2xl">
        <form
          onSubmit={handleSend}
          className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-4"
        >
          <div>
            <label className="text-sm font-semibold text-muted block mb-1">Target Audience</label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg"
            >
              <option value="ALL">All Platform Users</option>
              <option value="LANDLORD">Property Owners / Landlords</option>
              <option value="CARETAKER">Building Caretakers</option>
              <option value="TENANT">Tenants</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-semibold text-muted block mb-1">Notification Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Scheduled System Maintenance"
              required
              className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-muted block mb-1">Message Body</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Enter message text..."
              rows={4}
              required
              className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="rounded-full bg-accent text-ink px-6 py-3 font-semibold hover:bg-ink hover:text-board disabled:opacity-50 transition-colors"
          >
            {sending ? "Sending..." : "Send Broadcast"}
          </button>

          {status && (
            <p className="text-sm font-semibold text-green-700 bg-green-50 p-3 rounded-xl border border-green-200">
              {status}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}

