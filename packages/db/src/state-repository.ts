import type { TrinityState } from "@trinity/shared";
import { getDb } from "./client";

const COLLECTION = "trinity_state";
const SINGLETON_ID = "singleton";

interface StateDocument extends TrinityState {
  _id: string;
  updatedAt: string;
}

export async function loadTrinityState(
  fallback: TrinityState,
): Promise<TrinityState> {
  const db = await getDb();
  const doc = await db
    .collection<StateDocument>(COLLECTION)
    .findOne({ _id: SINGLETON_ID });

  if (!doc) {
    await saveTrinityState(fallback);
    return structuredClone(fallback);
  }

  const { _id: _, updatedAt: __, ...raw } = doc;
  const state = raw as TrinityState;
  return {
    ...fallback,
    ...state,
    agentSpecs: state.agentSpecs ?? fallback.agentSpecs,
    subscriptions: state.subscriptions ?? fallback.subscriptions,
    settings: state.settings ?? fallback.settings,
  };
}

export async function saveTrinityState(state: TrinityState): Promise<void> {
  const db = await getDb();
  const doc: StateDocument = {
    ...structuredClone(state),
    _id: SINGLETON_ID,
    updatedAt: new Date().toISOString(),
  };

  await db
    .collection<StateDocument>(COLLECTION)
    .updateOne({ _id: SINGLETON_ID }, { $set: doc }, { upsert: true });
}
