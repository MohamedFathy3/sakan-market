// المفضلة محفوظة على جهاز الزائر، فبتشتغل من غير تسجيل دخول
const KEY = "sakan:favorites:v1";
const EMPTY: readonly string[] = [];

let ids: readonly string[] | null = null; // null = لسه ما اتقرتش من المتصفح
const listeners = new Set<() => void>();

function read(): readonly string[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : EMPTY;
  } catch {
    return EMPTY;
  }
}

function save(next: readonly string[]) {
  ids = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // التخزين مقفول في المتصفح: المفضلة هتفضل لحد ما الصفحة تتقفل
  }
  listeners.forEach((notify) => notify());
}

// لو المفضلة اتغيرت في تاب تاني
const onStorage = (event: StorageEvent) => {
  if (event.key !== KEY && event.key !== null) return;
  ids = read();
  listeners.forEach((notify) => notify());
};

export const favoritesStore = {
  subscribe(notify: () => void) {
    if (listeners.size === 0) window.addEventListener("storage", onStorage);
    listeners.add(notify);
    return () => {
      listeners.delete(notify);
      if (listeners.size === 0) window.removeEventListener("storage", onStorage);
    };
  },
  get: () => (ids ??= read()),
  getServer: () => EMPTY,
  // الأحدث الأول
  toggle(id: string) {
    const current = favoritesStore.get();
    save(current.includes(id) ? current.filter((item) => item !== id) : [id, ...current]);
  },
  remove(removed: readonly string[]) {
    save(favoritesStore.get().filter((id) => !removed.includes(id)));
  },
};
