import type { Alternative, RiskLevel } from "./types";

export function getAlternatives(level: RiskLevel, origin: string, destination: string): Alternative[] {
  if (level === "LOW") return [
    { title: "Keep your current connection", detail: "Your transfer buffer is currently comfortable.", tag: "RECOMMENDED" },
    { title: "Set a platform reminder", detail: "Review platform information before your first train arrives.", tag: "PREPARE" }
  ];
  return [
    { title: "Check an earlier connecting service", detail: `Look for an earlier service between ${origin} and ${destination}.`, tag: "TIME-SAVING" },
    { title: "Review a later connection", detail: "A later departure may give you more transfer time.", tag: "LOWER RISK" },
    { title: "Contact railway support", detail: "Confirm ticket rules and available options before changing trains.", tag: "VERIFY" }
  ];
}
