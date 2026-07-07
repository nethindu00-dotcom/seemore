// src/lib/api.js

const SCRIPT_URL = import.meta.env.VITE_SHEET_API_URL;

export function isConfigured() {
  return Boolean(SCRIPT_URL);
}

export async function submitRegistration(type, record) {
  const res = await fetch(SCRIPT_URL, {
    method: 'POST',
    // Apps Script doesn't handle preflight CORS well, so use text/plain
    // to avoid a preflight request being sent at all.
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ type, record })
  });
  const data = await res.json();
  if (!data.ok) throw new Error(data.error || 'Failed to save');
  return data;
}

export async function fetchRegistrations(type, password) {
  const url = `${SCRIPT_URL}?type=${type}&password=${encodeURIComponent(password)}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.unauthorized) return { ok: false, unauthorized: true };
  if (!data.ok) return { ok: false, error: data.error };
  return { ok: true, records: data.records };
}