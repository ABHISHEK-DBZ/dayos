"use client";

import { useEffect, useRef, useState } from "react";
import { API_BASE } from "./api";

export type LiveState = "connecting" | "live" | "offline";

type Listener = (path: string) => void;
type StateListener = (state: LiveState) => void;

let sharedSource: EventSource | null = null;
let sharedState: LiveState = "connecting";
let debounceTimer: number | undefined;
const mutationListeners = new Set<Listener>();
const stateListeners = new Set<StateListener>();

function broadcastState(next: LiveState) {
  sharedState = next;
  stateListeners.forEach((fn) => fn(next));
}

function ensureConnection() {
  if (typeof window === "undefined" || typeof EventSource === "undefined") {
    return;
  }
  if (sharedSource && sharedSource.readyState !== EventSource.CLOSED) {
    return;
  }

  broadcastState("connecting");
  const source = new EventSource(`${API_BASE}/api/v1/events/stream`);
  sharedSource = source;

  source.addEventListener("ready", () => broadcastState("live"));

  source.addEventListener("mutation", (event) => {
    broadcastState("live");
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      try {
        const data = JSON.parse((event as MessageEvent).data);
        if (data?.path) {
          mutationListeners.forEach((fn) => fn(data.path));
        }
      } catch {
        /* ignore malformed event */
      }
    }, 180);
  });

  source.onerror = () => broadcastState("offline");
}

/**
 * Subscribes to a single shared SSE event stream across all dashboard components.
 */
export function useRealtime(onMutation: (path: string) => void): LiveState {
  const [state, setState] = useState<LiveState>(sharedState);
  const handler = useRef(onMutation);
  handler.current = onMutation;

  useEffect(() => {
    ensureConnection();
    setState(sharedState);

    const onMut: Listener = (path) => handler.current(path);
    const onState: StateListener = (next) => setState(next);

    mutationListeners.add(onMut);
    stateListeners.add(onState);

    return () => {
      mutationListeners.delete(onMut);
      stateListeners.delete(onState);
    };
  }, []);

  return state;
}
