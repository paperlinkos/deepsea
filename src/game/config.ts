/** Tuning values kept together so the survival loop can be balanced without touching gameplay code. */
export const OXYGEN = {
  surfaceY: -0.12,
  refillPerSecond: 24,
  submergedDrainPerSecond: 3.3,
  sprintDrainMultiplier: 1.65,
  lowWarning: 25,
  criticalWarning: 10,
} as const

export const SWIM = {
  acceleration: 9,
  drag: 2.8,
  maxSpeed: 4.8,
  loadedMaxSpeed: 3.25,
  playerRadius: .34,
} as const
