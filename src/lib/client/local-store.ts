"use client";

import { useSyncExternalStore } from "react";

/** Minimal localStorage-backed store usable with useSyncExternalStore (SSR-safe, cross-tab). */
export function createLocalStore<T>(key: string, initial: T, validate: (value: unknown) => value is T) {
  let cached: T = initial;
  let cachedRaw: string | null = null;
  const listeners = new Set<() => void>();

  function read(): T {
    if (typeof window === "undefined") return initial;
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      return initial; // storage blocked (private mode etc.)
    }
    if (raw === cachedRaw) return cached;
    cachedRaw = raw;
    try {
      const parsed: unknown = raw ? JSON.parse(raw) : initial;
      cached = validate(parsed) ? parsed : initial;
    } catch {
      cached = initial;
    }
    return cached;
  }

  function emit() {
    listeners.forEach((l) => l());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key || e.key === null) emit();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  function write(next: T) {
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch (error) {
      console.warn(`[local-store] could not persist "${key}"`, error);
    }
    // Drop the raw cache so read() re-parses what is (or is not) in storage.
    cachedRaw = null;
    cached = next;
    emit();
  }

  function useStore(): T {
    return useSyncExternalStore(subscribe, read, () => initial);
  }

  return { useStore, read, write };
}
