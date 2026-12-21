"use client";
import { useSyncExternalStore } from "react";
import { favoritesStore } from "../client/favorites-store";

export function useFavorites() {
  const ids = useSyncExternalStore(favoritesStore.subscribe, favoritesStore.get, favoritesStore.getServer);
  return { ids, toggle: favoritesStore.toggle, remove: favoritesStore.remove };
}
