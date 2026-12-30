import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import type { CaretakerId, TuayfuState } from '../types/tuayfu';
import { advanceSimulation } from './simulationEngine';

export type SyncStatus = 'offline' | 'connecting' | 'connected' | 'syncing' | 'error';

export interface RemoteHomeRecord {
  home_code: string;
  state: TuayfuState;
  updated_by: CaretakerId;
  client_id: string;
  revision: number;
  updated_at: string;
}

const HOME_CODE_STORAGE_KEY = 'tuayfu_home_code_v1';
const DEFAULT_HOME_CODE = 'pipi-bam-tuayfu-home';

// Unique per-tab session ID so we never re-apply our own echoed Realtime events
export const LOCAL_CLIENT_ID = `client-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';
const ENV_HOME_CODE =
  (import.meta.env.VITE_TUAYFU_HOME_CODE as string | undefined)?.trim() ?? '';

export function isSupabaseConfigured(): boolean {
  return Boolean(
    SUPABASE_URL &&
      SUPABASE_ANON_KEY &&
      !SUPABASE_URL.includes('YOUR_PROJECT_ID') &&
      !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY')
  );
}

let cachedClient: SupabaseClient | null = null;

function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      realtime: {
        params: {
          eventsPerSecond: 4,
        },
      },
    });
  }
  return cachedClient;
}

export function getActiveHomeCode(): string {
  try {
    const saved = window.localStorage.getItem(HOME_CODE_STORAGE_KEY)?.trim();
    if (saved && saved.length >= 6) return saved;
  } catch {
    // ignore
  }
  if (ENV_HOME_CODE && ENV_HOME_CODE.length >= 6) return ENV_HOME_CODE;
  return DEFAULT_HOME_CODE;
}

export function setActiveHomeCode(code: string): string {
  const cleaned = code.trim();
  if (cleaned.length >= 6) {
    try {
      window.localStorage.setItem(HOME_CODE_STORAGE_KEY, cleaned);
    } catch {
      // ignore
    }
    return cleaned;
  }
  return getActiveHomeCode();
}

export async function fetchRemoteHome(
  homeCode: string
): Promise<{ record: RemoteHomeRecord | null; error?: string }> {
  const client = getSupabaseClient();
  if (!client) return { record: null };

  const { data, error } = await client
    .from('tuayfu_homes')
    .select('home_code, state, updated_by, client_id, revision, updated_at')
    .eq('home_code', homeCode)
    .maybeSingle();

  if (error) {
    return { record: null, error: error.message };
  }

  if (!data) {
    return { record: null };
  }

  const record = data as RemoteHomeRecord;
  return {
    record: {
      ...record,
      state: advanceSimulation(record.state, Date.now()),
    },
  };
}

export async function pushRemoteHome(params: {
  homeCode: string;
  state: TuayfuState;
  updatedBy: CaretakerId;
  nextRevision: number;
}): Promise<{ ok: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client) return { ok: false };

  const { error } = await client.from('tuayfu_homes').upsert(
    {
      home_code: params.homeCode,
      state: params.state,
      updated_by: params.updatedBy,
      client_id: LOCAL_CLIENT_ID,
      revision: params.nextRevision,
    },
    { onConflict: 'home_code' }
  );

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export function subscribeToRemoteHome(
  homeCode: string,
  onRemoteUpdate: (record: RemoteHomeRecord) => void,
  onStatusChange: (status: SyncStatus) => void
): () => void {
  const client = getSupabaseClient();
  if (!client) {
    onStatusChange('offline');
    return () => {};
  }

  onStatusChange('connecting');

  const channel: RealtimeChannel = client
    .channel(`tuayfu-home-${homeCode}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'tuayfu_homes',
        filter: `home_code=eq.${homeCode}`,
      },
      (payload) => {
        const nextRow = payload.new as RemoteHomeRecord | undefined;
        if (!nextRow || !nextRow.state) return;
        // Skip our own echoed push
        if (nextRow.client_id === LOCAL_CLIENT_ID) return;
        onRemoteUpdate({
          ...nextRow,
          state: advanceSimulation(nextRow.state, Date.now()),
        });
      }
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        onStatusChange('connected');
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        onStatusChange('error');
      }
    });

  return () => {
    void client.removeChannel(channel);
  };
}
