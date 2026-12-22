export const queryKeys = {
  me: ["me"] as const,
  listings: ["listings"] as const,
  myListings: ["listings", "mine"] as const,
  publicListings: ["listings", "public"] as const,
  listing: (id: string) => ["listings", id] as const,
  activities: ["activities"] as const,
  cities: ["cities"] as const,
  areas: ["areas"] as const,
  locations: ["locations"] as const,
  unitOptions: ["unit-options"] as const,
  users: ["users"] as const,
  bookings: ["bookings"] as const,
  cleaning: ["cleaning"] as const,
  visits: ["visits"] as const,
  points: ["points"] as const,
};

export const staleTimes = { live: 0, normal: 60_000, static: 60 * 60_000 } as const;
