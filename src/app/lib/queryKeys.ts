/**
 * Centralised query key factory. Every feature registers its keys here so cache
 * invalidation stays consistent across hooks.
 */
export const queryKeys = {
  auth: {
    me: () => ["auth", "me"] as const,
  },
};
