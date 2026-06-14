const BASE = "http://localhost:8000";

// ── types ─────────────────────────────────────────────────────────────────────

export interface PredictResult {
  filename:        string;
  machine_type:    string;
  label:           "NORMAL" | "ABNORMAL";
  confidence:      number;
  normal_prob:     number;
  abnormal_prob:   number;
  spectrogram_b64: string;
}

export interface HistoryRecord {
  id:           number;
  timestamp:    string;
  machine_type: string;
  filename:     string;
  label:        "NORMAL" | "ABNORMAL";
  confidence:   number;
  normal_prob:  number;
  abnormal_prob: number;
}

export interface MachineStats {
  machine_type:   string;
  total:          number;
  abnormal:       number;
  avg_confidence: number;
}

export interface Stats {
  total:          number;
  abnormal:       number;
  normal:         number;
  faults_today:   number;
  analysed_today: number;
  machines:       MachineStats[];
}

export interface MachineStatusRecord {
  machine_type:  string;
  latest:        HistoryRecord | null;
  total_uploads: number;
}

export interface DailyStatRecord {
  day:          string;   // "YYYY-MM-DD"
  machine_type: string;
  total:        number;
  abnormal:     number;
}

// ── helpers ───────────────────────────────────────────────────────────────────

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// ── api calls ─────────────────────────────────────────────────────────────────

export async function predict(file: File, machineType: string): Promise<PredictResult> {
  const form = new FormData();
  form.append("file", file);
  form.append("machine_type", machineType);
  const res = await fetch(`${BASE}/predict`, { method: "POST", body: form });
  return json<PredictResult>(res);
}

export async function getHistory(params?: {
  limit?: number;
  machine_type?: string;
  label?: string;
}): Promise<HistoryRecord[]> {
  const q = new URLSearchParams();
  if (params?.limit)        q.set("limit",        String(params.limit));
  if (params?.machine_type) q.set("machine_type", params.machine_type);
  if (params?.label)        q.set("label",        params.label);
  const res = await fetch(`${BASE}/history?${q}`);
  return json<HistoryRecord[]>(res);
}

export async function getStats(): Promise<Stats> {
  const res = await fetch(`${BASE}/stats`);
  return json<Stats>(res);
}

export async function getMachineStatus(): Promise<MachineStatusRecord[]> {
  const res = await fetch(`${BASE}/machines`);
  return json<MachineStatusRecord[]>(res);
}

export async function getDailyStats(days = 7): Promise<DailyStatRecord[]> {
  const res = await fetch(`${BASE}/stats/daily?days=${days}`);
  return json<DailyStatRecord[]>(res);
}

export async function healthCheck(): Promise<{ status: string }> {
  const res = await fetch(`${BASE}/health`);
  return json<{ status: string }>(res);
}
