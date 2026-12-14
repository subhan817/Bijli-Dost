import { supabase } from '@/lib/supabase';
import type { ApplianceItem, BillRecord, SystemHealth, UserPreferences } from '@/types/bill';

const API_BASE = '/api';

const DEMO_SESSION_KEY = 'bijli-dost-demo-session';
let demoSessionId: string | null = null;

/** Random ID that keeps this browser's demo data separate from other visitors. */
function getDemoSessionId(): string {
  if (demoSessionId) return demoSessionId;
  try {
    demoSessionId = localStorage.getItem(DEMO_SESSION_KEY);
  } catch {
    // storage may be blocked; fall back to an in-memory ID
  }
  if (!demoSessionId) {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    demoSessionId = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    try {
      localStorage.setItem(DEMO_SESSION_KEY, demoSessionId);
    } catch {
      // ignore blocked storage
    }
  }
  return demoSessionId;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  if (!supabase) return { 'X-Demo-Session': getDemoSessionId() };
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const authHeaders = await getAuthHeaders();
  const headers = new Headers(init?.headers || {});
  Object.entries(authHeaders).forEach(([k, v]) => headers.set(k, v));

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      // ignore non-json error body
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getHealth: () => request<SystemHealth>('/health'),

  listBills: () => request<{ bills: BillRecord[]; demoMode: boolean }>('/bills'),

  getBill: (id: string) =>
    request<{ bill: BillRecord; previousBill: BillRecord | null }>(`/bills/${encodeURIComponent(id)}`),

  analyzeBill: async (params: { file?: File | null; provider: string; useSample?: boolean }) => {
    const formData = new FormData();
    formData.append('provider', params.provider);
    if (params.useSample || !params.file) {
      formData.append('useSample', 'true');
    } else {
      formData.append('billFile', params.file);
    }

    return request<{ bill: BillRecord; analysisSource: string; aiWarning?: string }>('/bills/analyze', {
      method: 'POST',
      body: formData,
    });
  },

  refreshBillInsights: (id: string) =>
    request<{ bill: BillRecord; source: string }>(`/bills/${encodeURIComponent(id)}/insights`, {
      method: 'POST',
    }),

  deleteBill: (id: string) =>
    request<{ ok: boolean }>(`/bills/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getAppliances: () => request<{ appliances: ApplianceItem[] }>('/appliances'),

  saveAppliances: (appliances: ApplianceItem[]) =>
    request<{ appliances: ApplianceItem[] }>('/appliances', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appliances }),
    }),

  getCalculatorTips: (payload: {
    appliances: ApplianceItem[];
    totalKwh: number;
    estimatedCost: number;
  }) =>
    request<{ tips: string[]; source: string }>('/calculator/ai-tips', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  getSettings: () =>
    request<{ preferences: UserPreferences; demoMode: boolean; aiConfigured: boolean }>('/settings'),

  saveSettings: (prefs: Partial<UserPreferences>) =>
    request<{ preferences: UserPreferences }>('/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(prefs),
    }),
};
