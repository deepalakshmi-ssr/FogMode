import type { RiskLevel } from "./types";

export function calculateRisk(bufferMinutes: number, delayMinutes: number) {
  const remaining = bufferMinutes - delayMinutes;
  const score = Math.max(0, Math.min(100, Math.round(100 - remaining * 2.1)));
  let level: RiskLevel = "LOW";
  if (remaining < 15) level = "HIGH";
  else if (remaining < 35) level = "MEDIUM";
  return { score, level, remaining };
}
