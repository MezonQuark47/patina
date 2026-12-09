"use client";

import type { Notice } from "./notices";

/** Notices live in this browser only, per wallet; they never leave the device. */
const LIMIT = 40;
const listeners = new Set<() => void>();
const lists = new Map<string, Notice[]>();
const seen = new Map<string, number>();

const listKey = (address: string) => `patina.notices.${address}`;
const seenKey = (address: string) => `patina.seen.${address}`;

const emit = () => listeners.forEach((l) => l());

export function readNotices(address: string): Notice[] {
  const hit = lists.get(address);
  if (hit) return hit;
  let list: Notice[] = [];
  try {
    const parsed = JSON.parse(localStorage.getItem(listKey(address)) ?? "[]");
    if (Array.isArray(parsed)) list = parsed.filter((n) => n && typeof n.id === "string").slice(0, LIMIT);
  } catch {}
  lists.set(address, list);
  return list;
}

export function addNotice(address: string, notice: Notice) {
  const current = readNotices(address);
  if (current.some((n) => n.id === notice.id)) return;
  const next = [notice, ...current].slice(0, LIMIT);
  lists.set(address, next);
  try {
    localStorage.setItem(listKey(address), JSON.stringify(next));
  } catch {}
  emit();
}

export function readSeen(address: string): number {
  const hit = seen.get(address);
  if (hit !== undefined) return hit;
  let at = 0;
  try {
    at = Number(localStorage.getItem(seenKey(address)) ?? 0) || 0;
  } catch {}
  seen.set(address, at);
  return at;
}

export function markSeen(address: string, at = Date.now()) {
  seen.set(address, at);
  try {
    localStorage.setItem(seenKey(address), String(at));
  } catch {}
  emit();
}

export function subscribeNotices(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (!e.key?.startsWith("patina.notices.") && !e.key?.startsWith("patina.seen.")) return;
    lists.clear();
    seen.clear();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}
