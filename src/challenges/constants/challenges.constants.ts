export const CHALLENGE_LIMITS = {
  REACTION_TEST: {
    MIN: 250,
    MAX: 450,
  },
  RAPID_FIRE: {
    NORMAL: { MIN: 1500, MAX: 3000 },
    HARD: { MIN: 800, MAX: 2000 },
  },
  PRECISION_DROP: {
    MIN: 60,
    MAX: 100,
  },
  SPOT_THE_DIFFERENCE: {
    MIN: 5,
    MAX: 15,
  },
} as const;
