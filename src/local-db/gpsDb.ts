import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('ascam_gps.db');

export interface LocalGpsPoint {
  id?: number;
  planId: string;
  latitude: number;
  longitude: number;
  accuracy: number | null;
  timestamp: string;
  synced: 0 | 1;
}

export function initGpsDb(): void {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS gps_points (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      planId    TEXT    NOT NULL,
      latitude  REAL    NOT NULL,
      longitude REAL    NOT NULL,
      accuracy  REAL,
      timestamp TEXT    NOT NULL,
      synced    INTEGER NOT NULL DEFAULT 0
    );
  `);
  db.execSync(`CREATE INDEX IF NOT EXISTS idx_plan_synced ON gps_points(planId, synced);`);
}

export type InsertGpsPointInput = Omit<LocalGpsPoint, 'id' | 'synced'>;

export function insertGpsPoint(point: InsertGpsPointInput): void {
  db.runSync(
    `INSERT INTO gps_points (planId, latitude, longitude, accuracy, timestamp, synced)
     VALUES (?, ?, ?, ?, ?, 0)`,
    point.planId,
    point.latitude,
    point.longitude,
    point.accuracy ?? null,
    point.timestamp
  );
}

export function getPendingPoints(planId: string): LocalGpsPoint[] {
  return db.getAllSync<LocalGpsPoint>(
    `SELECT * FROM gps_points WHERE planId = ? AND synced = 0 ORDER BY timestamp ASC`,
    planId
  );
}

export function getPendingCount(planId: string): number {
  const row = db.getFirstSync<{ count: number }>(
    `SELECT COUNT(*) as count FROM gps_points WHERE planId = ? AND synced = 0`,
    planId
  );
  return Number(row?.count ?? 0);
}

export function markAsSynced(ids: number[]): void {
  if (ids.length === 0) return;
  const placeholders = ids.map(() => '?').join(',');
  db.runSync(`UPDATE gps_points SET synced = 1 WHERE id IN (${placeholders})`, ...ids);
}

export function cleanSyncedPoints(planId: string): void {
  db.runSync(`DELETE FROM gps_points WHERE planId = ? AND synced = 1`, planId);
}

export function getAllPoints(planId: string): LocalGpsPoint[] {
  return db.getAllSync<LocalGpsPoint>(
    `SELECT * FROM gps_points WHERE planId = ? ORDER BY timestamp ASC`,
    planId
  );
}

export { db };
