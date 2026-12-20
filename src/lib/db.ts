
import { createClient, type Client } from "@libsql/client";
import { calculateRisk } from "./risk";
import type { Journey } from "./types";

let client: Client | null = null;
let initializing: Promise<Client> | null = null;

async function getDatabase(): Promise<Client> {
  if (client) return client;

  if (!initializing) {
    initializing = (async () => {
      const url = process.env.TURSO_DATABASE_URL;
      const authToken = process.env.TURSO_AUTH_TOKEN;

      if (!url || !authToken) {
        throw new Error("Missing Turso database environment variables.");
      }

      const db = createClient({ url, authToken });

      await db.execute(`
        CREATE TABLE IF NOT EXISTS journeys (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          origin TEXT NOT NULL,
          destination TEXT NOT NULL,
          firstTrain TEXT NOT NULL,
          secondTrain TEXT NOT NULL,
          arrivalTime TEXT NOT NULL,
          departureTime TEXT NOT NULL,
          bufferMinutes INTEGER NOT NULL,
          delayMinutes INTEGER NOT NULL,
          risk TEXT NOT NULL,
          riskScore INTEGER NOT NULL,
          updatedAt TEXT NOT NULL,
          status TEXT NOT NULL
        )
      `);

      const count = await db.execute(
        "SELECT COUNT(*) AS count FROM journeys"
      );

      if (Number(count.rows[0]?.count ?? 0) === 0) {
        const now = new Date().toISOString();

        const samples = [
          {
            id: "journey-1",
            name: "Chennai to Coimbatore",
            origin: "Chennai Central",
            destination: "Coimbatore Junction",
            firstTrain: "Chennai Express",
            secondTrain: "Intercity Express",
            arrivalTime: "08:40",
            departureTime: "09:25",
            bufferMinutes: 45,
            delayMinutes: 18
          },
          {
            id: "journey-2",
            name: "Madurai to Bengaluru",
            origin: "Madurai Junction",
            destination: "Bengaluru City",
            firstTrain: "Pandian Express",
            secondTrain: "Brindavan Express",
            arrivalTime: "06:10",
            departureTime: "06:55",
            bufferMinutes: 45,
            delayMinutes: 4
          }
        ];

        for (const s of samples) {
          const risk = calculateRisk(s.bufferMinutes, s.delayMinutes);
          const status =
            risk.level === "HIGH"
              ? "AT_RISK"
              : risk.level === "LOW"
                ? "SAFE"
                : "MONITORING";

          await db.execute({
            sql: `INSERT INTO journeys VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            args: [
              s.id, s.name, s.origin, s.destination,
              s.firstTrain, s.secondTrain, s.arrivalTime,
              s.departureTime, s.bufferMinutes, s.delayMinutes,
              risk.level, risk.score, now, status
            ]
          });
        }
      }

      client = db;
      return db;
    })();
  }

  try {
    return await initializing;
  } catch (error) {
    initializing = null;
    throw error;
  }
}

function convertRow(row: Record<string, unknown>): Journey {
  return row as unknown as Journey;
}

export async function listJourneys(): Promise<Journey[]> {
  const db = await getDatabase();

  const result = await db.execute(
    "SELECT * FROM journeys ORDER BY updatedAt DESC"
  );

  return result.rows.map((row) =>
    convertRow(row as Record<string, unknown>)
  );
}

export async function createJourney(
  input: Omit<
    Journey,
    "id" | "risk" | "riskScore" | "updatedAt" | "status" | "delayMinutes"
  >
): Promise<Journey> {
  const db = await getDatabase();

  const id = `j-${crypto.randomUUID()}`;
  const delayMinutes = 0;
  const risk = calculateRisk(input.bufferMinutes, delayMinutes);

  const item: Journey = {
    ...input,
    id,
    delayMinutes,
    risk: risk.level,
    riskScore: risk.score,
    updatedAt: new Date().toISOString(),
    status:
      risk.level === "HIGH"
        ? "AT_RISK"
        : risk.level === "LOW"
          ? "SAFE"
          : "MONITORING"
  };

  await db.execute({
    sql: `INSERT INTO journeys VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      item.id, item.name, item.origin, item.destination,
      item.firstTrain, item.secondTrain, item.arrivalTime,
      item.departureTime, item.bufferMinutes, item.delayMinutes,
      item.risk, item.riskScore, item.updatedAt, item.status
    ]
  });

  return item;
}

export async function updateDelay(
  id: string,
  delayMinutes: number
): Promise<Journey | null> {
  const db = await getDatabase();

  const result = await db.execute({
    sql: "SELECT * FROM journeys WHERE id = ?",
    args: [id]
  });

  if (!result.rows.length) return null;

  const found = convertRow(
    result.rows[0] as Record<string, unknown>
  );

  const risk = calculateRisk(found.bufferMinutes, delayMinutes);
  const status =
    risk.level === "HIGH"
      ? "AT_RISK"
      : risk.level === "LOW"
        ? "SAFE"
        : "MONITORING";

  await db.execute({
    sql: `UPDATE journeys
          SET delayMinutes = ?, risk = ?, riskScore = ?,
              updatedAt = ?, status = ?
          WHERE id = ?`,
    args: [
      delayMinutes,
      risk.level,
      risk.score,
      new Date().toISOString(),
      status,
      id
    ]
  });

  const updated = await db.execute({
    sql: "SELECT * FROM journeys WHERE id = ?",
    args: [id]
  });

  return updated.rows.length
    ? convertRow(updated.rows[0] as Record<string, unknown>)
    : null;
}

export async function removeJourney(id: string): Promise<void> {
  const db = await getDatabase();

  await db.execute({
    sql: "DELETE FROM journeys WHERE id = ?",
    args: [id]
  });
}
