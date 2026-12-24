import type { Size, Tier } from "./protocol";
export const budgets = {
  high: { dpr: 1.65, pixels: 4200000, sun: 2048, task: 1024, ambient: 24 },
  balanced: { dpr: 1.12, pixels: 1050000, sun: 1280, task: 768, ambient: 14 },
  low: { dpr: 0.82, pixels: 585000, sun: 768, task: 512, ambient: 8 },
};
export function scale(size: Size, tier: Tier) {
  const budget = budgets[tier];
  return Math.min(
    size.dpr,
    budget.dpr,
    Math.sqrt(budget.pixels / Math.max(1, size.width * size.height)),
  );
}
// Hysteresis keeps a scene near the boundary from repeatedly resizing.
export function adapt(tier: Tier, ms: number) {
  if (ms > 38) return tier === "high" ? "balanced" : "low";
  if (ms < 19) return tier === "low" ? "balanced" : "high";
  if (tier === "high" && ms > 27) return "balanced";
  return tier;
}
