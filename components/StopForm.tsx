"use client";

import { useState } from "react";
import { PRODUCTION_LINES, STOP_CAUSES } from "@/types/stops";

export default function StopForm() {
  const [line, setLine] = useState<string>(PRODUCTION_LINES[0]);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [cause, setCause] = useState<string>(STOP_CAUSES[0]);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors([]);
    setSuccess(false);

    const response = await fetch("/api/stops", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        line,
        startTime: new Date(startTime).toISOString(),
        endTime: endTime ? new Date(endTime).toISOString() : null,
        cause,
        comment: comment || undefined,
      }),
    });

    if (!response.ok) {
      const data = await response.json();
      setErrors(data.details ?? [data.error ?? "Something went wrong"]);
      return;
    }

    setSuccess(true);
    setStartTime("");
    setEndTime("");
    setComment("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Line
        <select value={line} onChange={(e) => setLine(e.target.value)}>
          {PRODUCTION_LINES.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      </label>

      <label>
        Start time
        <input
          type="datetime-local"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          required
        />
      </label>

      <label>
        End time (leave empty if the stop is ongoing)
        <input
          type="datetime-local"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
        />
      </label>

      <label>
        Cause
        <select value={cause} onChange={(e) => setCause(e.target.value)}>
          {STOP_CAUSES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>

      <label>
        Comment (optional)
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} />
      </label>

      <button type="submit">Log stop</button>

      {success && <p>Stop logged.</p>}
      {errors.length > 0 && (
        <ul>
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
    </form>
  );
}