export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";
export type Journey = {
  id: string;
  name: string;
  origin: string;
  destination: string;
  firstTrain: string;
  secondTrain: string;
  arrivalTime: string;
  departureTime: string;
  bufferMinutes: number;
  delayMinutes: number;
  risk: RiskLevel;
  riskScore: number;
  updatedAt: string;
  status: "MONITORING" | "AT_RISK" | "SAFE";
};
export type Alternative = { title: string; detail: string; tag: string; };
