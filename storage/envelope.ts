import type { AppState, PersistEnvelope } from "../types";
import { APP_VERSION } from "../constants/defaults";
import { normalizeState } from "../normalize/state";

export function createPersistEnvelope(state: AppState): PersistEnvelope {
  return {
    version: APP_VERSION,
    savedAt: new Date().toISOString(),
    state,
  };
}

export function parsePersistEnvelope(raw: string | null): PersistEnvelope | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !("state" in parsed)) return null;
    return {
      version: typeof parsed.version === "number" ? parsed.version : 0,
      savedAt: typeof parsed.savedAt === "string" ? parsed.savedAt : "",
      state: normalizeState((parsed as any).state),
    };
  } catch {
    return null;
  }
}
