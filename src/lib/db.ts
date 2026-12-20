import initSqlJs, { type Database } from "sql.js";
import fs from "node:fs";
import path from "node:path";
import { calculateRisk } from "./risk";
import type { Journey } from "./types";

export const runtime = "nodejs";
let database: Database | null = null;
let initializing: Promise<Database> | null = null;
const dataDir = path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "fogmode.sqlite");

async function getDatabase(): Promise<Database> {
  if (database) return database;
  if (!initializing) {
    initializing = (async () => {
      fs.mkdirSync(dataDir, { recursive: true });
      const SQL = await initSqlJs({
        locateFile: (file) => path.join(process.cwd(), "node_modules", "sql.js", "dist", file)
      });
      const db = fs.existsSync(dbPath)
        ? new SQL.Database(new Uint8Array(fs.readFileSync(dbPath)))
        : new SQL.Database();
      db.run(`CREATE TABLE IF NOT EXISTS journeys (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, origin TEXT NOT NULL, destination TEXT NOT NULL,
        firstTrain TEXT NOT NULL, secondTrain TEXT NOT NULL, arrivalTime TEXT NOT NULL,
        departureTime TEXT NOT NULL, bufferMinutes INTEGER NOT NULL, delayMinutes INTEGER NOT NULL,
        risk TEXT NOT NULL, riskScore INTEGER NOT NULL, updatedAt TEXT NOT NULL, status TEXT NOT NULL
      )`);
      const count = db.exec("SELECT COUNT(*) AS count FROM journeys")[0]?.values[0]?.[0] as number | undefined;
      if (!count) {
        const now = new Date().toISOString();
        const samples = [
          { id:"journey-1", name:"Chennai to Coimbatore", origin:"Chennai Central", destination:"Coimbatore Junction", firstTrain:"Chennai Express", secondTrain:"Intercity Express", arrivalTime:"08:40", departureTime:"09:25", bufferMinutes:45, delayMinutes:18 },
          { id:"journey-2", name:"Madurai to Bengaluru", origin:"Madurai Junction", destination:"Bengaluru City", firstTrain:"Pandian Express", secondTrain:"Brindavan Express", arrivalTime:"06:10", departureTime:"06:55", bufferMinutes:45, delayMinutes:4 }
        ];
        for (const s of samples) {
          const risk = calculateRisk(s.bufferMinutes, s.delayMinutes);
          const status = risk.level === "HIGH" ? "AT_RISK" : risk.level === "LOW" ? "SAFE" : "MONITORING";
          db.run("INSERT INTO journeys VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            [s.id,s.name,s.origin,s.destination,s.firstTrain,s.secondTrain,s.arrivalTime,s.departureTime,s.bufferMinutes,s.delayMinutes,risk.level,risk.score,now,status]);
        }
        persist(db);
      }
      database = db;
      return db;
    })();
  }
  return initializing;
}

function persist(db: Database) {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(dbPath, Buffer.from(db.export()));
}
function rows(db: Database): Journey[] {
  const result = db.exec("SELECT * FROM journeys ORDER BY updatedAt DESC");
  if (!result.length) return [];
  const cols = result[0].columns;
  return result[0].values.map((values) => Object.fromEntries(cols.map((c, i) => [c, values[i]])) as Journey);
}
export async function listJourneys() { return rows(await getDatabase()); }
export async function createJourney(input: Omit<Journey, "id"|"risk"|"riskScore"|"updatedAt"|"status"|"delayMinutes">) {
  const db = await getDatabase();
  const id = `j-${Date.now()}`;
  const delayMinutes = 0;
  const risk = calculateRisk(input.bufferMinutes, delayMinutes);
  const item: Journey = { ...input, id, delayMinutes, risk: risk.level, riskScore: risk.score, updatedAt: new Date().toISOString(), status: risk.level === "HIGH" ? "AT_RISK" : risk.level === "LOW" ? "SAFE" : "MONITORING" };
  db.run("INSERT INTO journeys VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    [item.id,item.name,item.origin,item.destination,item.firstTrain,item.secondTrain,item.arrivalTime,item.departureTime,item.bufferMinutes,item.delayMinutes,item.risk,item.riskScore,item.updatedAt,item.status]);
  persist(db);
  return item;
}
export async function updateDelay(id: string, delayMinutes: number) {
  const db = await getDatabase();
  const found = rows(db).find((j) => j.id === id);
  if (!found) return null;
  const risk = calculateRisk(found.bufferMinutes, delayMinutes);
  const status = risk.level === "HIGH" ? "AT_RISK" : risk.level === "LOW" ? "SAFE" : "MONITORING";
  db.run("UPDATE journeys SET delayMinutes=?, risk=?, riskScore=?, updatedAt=?, status=? WHERE id=?",
    [delayMinutes,risk.level,risk.score,new Date().toISOString(),status,id]);
  persist(db);
  return rows(db).find((j) => j.id === id) ?? null;
}
export async function removeJourney(id: string) {
  const db = await getDatabase();
  db.run("DELETE FROM journeys WHERE id=?", [id]);
  persist(db);
}
