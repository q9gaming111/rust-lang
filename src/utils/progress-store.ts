export const PROGRESS_STORAGE_KEY = 'rust-vn-completed-slugs';
export const LAST_VISITED_STORAGE_KEY = 'rust-vn-last-visited';
export const PROGRESS_EVENT = 'rust-vn-progress-change';

export interface ProgressSnapshot {
  completedSlugs: string[];
  lastVisitedSlug: string | null;
}

export function getCompletedSlugs(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return Array.from(new Set(parsed.filter((s): s is string => typeof s === 'string')));
    }
  } catch {
    // ignore corrupted storage
  }
  return [];
}

export function isSlugCompleted(slug: string): boolean {
  return getCompletedSlugs().includes(slug);
}

export function getLastVisitedSlug(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(LAST_VISITED_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setLastVisitedSlug(slug: string): void {
  if (typeof window === 'undefined' || !slug) return;
  try {
    localStorage.setItem(LAST_VISITED_STORAGE_KEY, slug);
  } catch {
    // ignore
  }
  emitProgressChange();
}

export function toggleSlugCompleted(slug: string): boolean {
  if (typeof window === 'undefined') return false;
  const current = new Set(getCompletedSlugs());
  let nextState: boolean;
  if (current.has(slug)) {
    current.delete(slug);
    nextState = false;
  } else {
    current.add(slug);
    nextState = true;
  }
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(Array.from(current)));
  } catch {
    // ignore
  }
  emitProgressChange();
  return nextState;
}

export function markSlugCompleted(slug: string): void {
  if (typeof window === 'undefined') return;
  const current = new Set(getCompletedSlugs());
  if (!current.has(slug)) {
    current.add(slug);
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(Array.from(current)));
    } catch {
      // ignore
    }
    emitProgressChange();
  }
}

export function getProgressSnapshot(): ProgressSnapshot {
  return {
    completedSlugs: getCompletedSlugs(),
    lastVisitedSlug: getLastVisitedSlug(),
  };
}

export function emitProgressChange(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<ProgressSnapshot>(PROGRESS_EVENT, {
      detail: getProgressSnapshot(),
    })
  );
}

export function subscribeProgress(callback: (snapshot: ProgressSnapshot) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onCustom = (ev: Event) => {
    const customEv = ev as CustomEvent<ProgressSnapshot>;
    callback(customEv.detail ?? getProgressSnapshot());
  };
  const onStorage = (ev: StorageEvent) => {
    if (ev.key === PROGRESS_STORAGE_KEY || ev.key === LAST_VISITED_STORAGE_KEY) {
      callback(getProgressSnapshot());
    }
  };
  window.addEventListener(PROGRESS_EVENT, onCustom);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(PROGRESS_EVENT, onCustom);
    window.removeEventListener('storage', onStorage);
  };
}
