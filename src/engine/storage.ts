import type { CaretakerId, TuayfuState } from '../types/tuayfu';
import { advanceSimulation, createInitialTuayfuState } from './simulationEngine';

const STORAGE_KEY = 'tuayfu_home_life_v1';
const DEVICE_CARETAKER_KEY = 'tuayfu_device_caretaker_v1';

/**
 * Each phone remembers its own caretaker (Pipi or Bam) locally so
 * syncing the shared dog state via Supabase doesn't overwrite who is holding which phone!
 */
export function loadDeviceCaretaker(): CaretakerId {
  try {
    const val = window.localStorage.getItem(DEVICE_CARETAKER_KEY);
    if (val === 'pipi' || val === 'bam' || val === 'together') return val;
  } catch {
    // ignore
  }
  return 'together';
}

export function saveDeviceCaretaker(caretaker: CaretakerId): void {
  try {
    window.localStorage.setItem(DEVICE_CARETAKER_KEY, caretaker);
  } catch {
    // ignore
  }
}

export function loadTuayfuState(): TuayfuState {
  const deviceCaretaker = loadDeviceCaretaker();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = { ...createInitialTuayfuState(), caretaker: deviceCaretaker };
      saveTuayfuState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as TuayfuState;
    if (!parsed || typeof parsed.adoptedAt !== 'number') {
      return { ...createInitialTuayfuState(), caretaker: deviceCaretaker };
    }
    const simulated = {
      ...advanceSimulation(parsed, Date.now()),
      caretaker: deviceCaretaker,
    };
    saveTuayfuState(simulated);
    return simulated;
  } catch {
    return { ...createInitialTuayfuState(), caretaker: deviceCaretaker };
  }
}

export function saveTuayfuState(state: TuayfuState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

/**
 * Compact UTF-8 safe share code (offline backup if Supabase is not configured yet)
 */
export function encodeShareCode(state: TuayfuState): string {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return `TUAYFU1:${btoa(binary)}`;
}

export function decodeShareCode(code: string): TuayfuState | null {
  try {
    const trimmed = code.trim();
    const payload = trimmed.startsWith('TUAYFU1:') ? trimmed.slice(8) : trimmed;
    const binary = atob(payload);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as TuayfuState;
    if (!parsed || typeof parsed.adoptedAt !== 'number' || !Array.isArray(parsed.diary)) {
      return null;
    }
    return {
      ...advanceSimulation(parsed, Date.now()),
      caretaker: loadDeviceCaretaker(),
    };
  } catch {
    return null;
  }
}
