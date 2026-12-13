export const queryKeys = {
  me: ["me"] as const,
  listings: ["listings"] as const,
  myListings: ["listings", "mine"] as const,
  listing: (id: string) => ["listings", id] as const,
  users: ["users"] as const,
};

export const staleTimes = { live: 0, normal: 60_000, static: 60 * 60_000 } as const;
