"use client";

import { useState } from "react";

import type { StopSummary } from "@/lib/stop-summary";
import { PRODUCTION_LINES } from "@/types/stops";

function formatDowntime(milliseconds: number) {
  const totalMinutes = Math.floor(milliseconds / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours + "h " + minutes + "m";
}

export default function SummaryView() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [result, setResult] = useState<StopSummary | null>(null);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setResult(null);

    const fromIso = new Date(from + "T00:00:00").toISOString();
    const toIso = new Date(to + "T23:59:59.999").toISOString();

    const params = new URLSearchParams({ from: fromIso, to: toIso });
    const response = await fetch("/api/summary?" + params.toString());
    const data = await response.json();

    if (response.ok) {
      setResult(data);
    } else {
      setError(data.error);
    }
  }

  return (
    <div>
      <form className="filters" onSubmit={handleSubmit}>
        <label>
          From
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} required />
        </label>
        <label>
          To
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} required />
        </label>
        <button type="submit">Show summary</button>
      </form>

      {error && <p className="error">{error}</p>}

      {result && (
        <>
          <h2>Downtime per line</h2>
          <table>
            <thead>
              <tr><th>Line</th><th>Downtime</th></tr>
            </thead>
            <tbody>
              {PRODUCTION_LINES.map((line) => (
                <tr key={line}>
                  <td>{line}</td>
                  <td>{formatDowntime(result.lineDowntimeMilliseconds[line])}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Downtime per cause</h2>
          <table>
            <thead>
              <tr><th>Cause</th><th>Downtime</th></tr>
            </thead>
            <tbody>
              {result.causeDowntime.map((item) => (
                <tr key={item.cause}>
                  <td>{item.cause}</td>
                  <td>{formatDowntime(item.downtimeMilliseconds)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}