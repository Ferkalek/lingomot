import { addLocalDays } from "@/lib/time/days";
import { MIN_REVIEW_DAYS, SNOOZE_DAYS, SUPPORTED_DAYS } from "./config";

export const SUPPORT_STORAGE_KEY = "lf.support";
const listeners = new Set<() => void>();

export function subscribeSupport(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function shouldShowSupport({
  reviewDays,
  nextShowAt,
  now,
  online,
  hasUrl,
}: {
  reviewDays: number;
  nextShowAt: string | null;
  now: Date;
  online: boolean;
  hasUrl: boolean;
}): boolean {
  if (!online || !hasUrl) return false;
  if (nextShowAt) {
    const next = new Date(nextShowAt);
    return !Number.isNaN(next.getTime()) && now >= next;
  }
  return reviewDays >= MIN_REVIEW_DAYS;
}

export function nextAfterLater(now: Date): Date {
  return addLocalDays(now, SNOOZE_DAYS);
}

export function nextAfterSupport(now: Date): Date {
  return addLocalDays(now, SUPPORTED_DAYS);
}

export function readNextSupportAt(): string | null {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(SUPPORT_STORAGE_KEY) ?? "null");
    if (typeof value !== "object" || value === null || !("nextShowAt" in value)) return null;
    const nextShowAt = value.nextShowAt;
    return typeof nextShowAt === "string" && !Number.isNaN(new Date(nextShowAt).getTime()) ? nextShowAt : null;
  } catch {
    return null;
  }
}

export function getServerNextSupportAt(): null {
  return null;
}

export function deferSupportUntil(date: Date): string {
  const nextShowAt = date.toISOString();
  try {
    window.localStorage.setItem(SUPPORT_STORAGE_KEY, JSON.stringify({ nextShowAt }));
  } catch {
    // Якщо сховище недоступне, відкладення діє лише в поточній сторінці.
  }
  listeners.forEach((listener) => listener());
  return nextShowAt;
}