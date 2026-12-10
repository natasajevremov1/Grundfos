"use client";

import { useEffect, useState } from "react";

import { PRODUCTION_LINES, type Stop } from "@/types/stops";

function formatDateTime(value: string | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function dateAtStartOfDay(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 0, 0, 0, 0).toISOString();
}

function dateAtEndOfDay(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 23, 59, 59, 999).toISOString();
}

function getApiError(data: unknown) {
  if (!data || typeof data !== "object") {
    return "Unable to process the server response";
  }

  const response = data as { error?: string; details?: string[] };

  if (response.details?.length) {
    return response.details.join(". ");
  }

  return response.error ?? "Something went wrong";
}

export default function StopList() {
  const [stops, setStops] = useState<Stop[]>([]);
  const [line, setLine] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [endTimes, setEndTimes] = useState<Record<number, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadStops() {
    setLoading(true);
    setError("");

    const params = new URLSearchParams();
    if (line) params.set("line", line);
    if (from) params.set("from", dateAtStartOfDay(from));
    if (to) params.set("to", dateAtEndOfDay(to));

    const query = params.toString();

    try {
      const response = await fetch(`/api/stops${query ? `?${query}` : ""}`);
      const data: unknown = await response.json();

      if (!response.ok) {
        setError(getApiError(data));
        setStops([]);
        return;
      }

      setStops(data as Stop[]);
    } catch {
      setError("Unable to load stops");
      setStops([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function loadInitialStops() {
      try {
        const response = await fetch("/api/stops");
        const data: unknown = await response.json();

        if (!response.ok) {
          setError(getApiError(data));
          setStops([]);
          return;
        }

        setStops(data as Stop[]);
      } catch {
        setError("Unable to load stops");
        setStops([]);
      } finally {
        setLoading(false);
      }
    }

    void loadInitialStops();
  }, []);

  async function closeStop(id: number) {
    const localEndTime = endTimes[id];
    setError("");

    if (!localEndTime) {
      setError("Choose an end time before closing the stop");
      return;
    }

    try {
      const response = await fetch(`/api/stops/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endTime: new Date(localEndTime).toISOString() }),
      });
      const data: unknown = await response.json();

      if (!response.ok) {
        setError(getApiError(data));
        return;
      }

      await loadStops();
    } catch {
      setError("Unable to close the stop");
    }
  }

  return (
    <>
      <form
        className="filters"
        onSubmit={(event) => {
          event.preventDefault();
          void loadStops();
        }}
      >
        <label>
          Line
          <select value={line} onChange={(event) => setLine(event.target.value)}>
            <option value="">All lines</option>
            {PRODUCTION_LINES.map((lineName) => (
              <option key={lineName} value={lineName}>{lineName}</option>
            ))}
          </select>
        </label>

        <label>
          From
          <input
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
          />
        </label>

        <label>
          To
          <input
            type="date"
            value={to}
            onChange={(event) => setTo(event.target.value)}
          />
        </label>

        <button type="submit">Apply filters</button>
      </form>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <p>Loading stops...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Line</th>
              <th>Start</th>
              <th>End</th>
              <th>Cause</th>
              <th>Comment</th>
            </tr>
          </thead>
          <tbody>
            {stops.map((stop) => (
              <tr key={stop.id}>
                <td>{stop.line}</td>
                <td>{formatDateTime(stop.startTime)}</td>
                <td>
                  {stop.endTime ? (
                    formatDateTime(stop.endTime)
                  ) : (
                    <>
                      <span className="badge-ongoing">Ongoing</span>{" "}
                      <input
                        type="datetime-local"
                        aria-label={`End time for stop ${stop.id}`}
                        value={endTimes[stop.id] ?? ""}
                        onChange={(event) =>
                          setEndTimes((current) => ({
                            ...current,
                            [stop.id]: event.target.value,
                          }))
                        }
                      />{" "}
                      <button type="button" onClick={() => void closeStop(stop.id)}>
                        Close
                      </button>
                    </>
                  )}
                </td>
                <td>{stop.cause}</td>
                <td>{stop.comment ?? "-"}</td>
              </tr>
            ))}
            {stops.length === 0 && (
              <tr>
                <td colSpan={5}>No stops found.</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </>
  );
}
