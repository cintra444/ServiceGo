import { createInitialDemoState, DEMO_STORAGE_VERSION, type DemoState } from "./demoSeed";
import type { UserRole } from "../types/api";

const DEMO_STATE_KEY = "servicego:demo:state:v1";
const DEMO_SESSION_ACTIVE_KEY = "servicego:demo:session-active:v1";
const DEMO_PROFILE_ROLE_KEY = "servicego:demo:profile-role:v1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasValidNextIds(value: unknown): value is DemoState["nextIds"] {
  if (!isRecord(value)) {
    return false;
  }
  const keys: (keyof DemoState["nextIds"])[] = [
    "trip",
    "customer",
    "vehicle",
    "payment",
    "expense",
    "agendamento",
    "user",
  ];
  return keys.every((key) => typeof value[key] === "number" && Number.isFinite(value[key]) && (value[key] as number) >= 1);
}

function isValidDemoState(value: unknown): value is DemoState {
  if (!isRecord(value)) {
    return false;
  }
  if (value.version !== DEMO_STORAGE_VERSION) {
    return false;
  }
  if (!hasValidNextIds(value.nextIds)) {
    return false;
  }
  if (
    !Array.isArray(value.users) ||
    !Array.isArray(value.customers) ||
    !Array.isArray(value.vehicles) ||
    !Array.isArray(value.trips) ||
    !Array.isArray(value.payments) ||
    !Array.isArray(value.expenses) ||
    !Array.isArray(value.agendamentos)
  ) {
    return false;
  }
  if (!isRecord(value.config) || typeof value.config.usuarioId !== "number") {
    return false;
  }
  return true;
}

function persistDemoState(state: DemoState): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(DEMO_STATE_KEY, JSON.stringify(state));
}

export function getDemoState(): DemoState {
  if (typeof window === "undefined") {
    return createInitialDemoState();
  }

  let raw: string | null;
  try {
    raw = window.localStorage.getItem(DEMO_STATE_KEY);
  } catch {
    return createInitialDemoState();
  }

  if (!raw) {
    const initial = createInitialDemoState();
    try { persistDemoState(initial); } catch { /* Private browsing or full storage: remain usable for this session. */ }
    return initial;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isValidDemoState(parsed)) {
      // Keep a single recovery copy before replacing an incompatible snapshot.
      try {
        const backupKey = `${DEMO_STATE_KEY}:invalid`;
        if (!window.localStorage.getItem(backupKey)) window.localStorage.setItem(backupKey, raw);
      } catch { /* Recovery copy is best-effort when storage is unavailable. */ }
      const initial = createInitialDemoState();
      try { persistDemoState(initial); } catch { /* Keep the in-memory seed available. */ }
      return initial;
    }
    return parsed;
  } catch {
    try {
      const backupKey = `${DEMO_STATE_KEY}:invalid`;
      if (!window.localStorage.getItem(backupKey)) window.localStorage.setItem(backupKey, raw);
    } catch { /* Best-effort recovery copy. */ }
    const fallback = createInitialDemoState();
    try { persistDemoState(fallback); } catch { /* Storage may be unavailable or full. */ }
    return fallback;
  }
}

export function updateDemoState(updater: (current: DemoState) => DemoState): DemoState {
  const current = getDemoState();
  const next = updater(current);
  try {
    persistDemoState(next);
  } catch {
    throw new Error("Não foi possível salvar os dados neste navegador. Verifique o espaço disponível no armazenamento.");
  }
  return next;
}

export function resetDemoState(): DemoState {
  const fresh = createInitialDemoState();
  try { persistDemoState(fresh); } catch { /* Surface persistence errors in the next operation. */ }
  return fresh;
}

export function getDemoSessionActive(): boolean {
  if (typeof window === "undefined") {
    return true;
  }
  try {
    const raw = window.localStorage.getItem(DEMO_SESSION_ACTIVE_KEY);
    if (raw === null) {
      return true;
    }
    return raw === "true";
  } catch {
    return true;
  }
}

export function setDemoSessionActive(active: boolean): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(DEMO_SESSION_ACTIVE_KEY, active ? "true" : "false");
}

export function getDemoProfileRole(): UserRole {
  if (typeof window === "undefined") {
    return "MOTORISTA";
  }
  try {
    const raw = window.localStorage.getItem(DEMO_PROFILE_ROLE_KEY);
    return raw === "ADMINISTRADOR" ? "ADMINISTRADOR" : "MOTORISTA";
  } catch {
    return "MOTORISTA";
  }
}

export function setDemoProfileRole(role: UserRole): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(DEMO_PROFILE_ROLE_KEY, role);
}
