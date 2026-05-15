import { Database } from 'bun:sqlite';

export interface PoolSnapshot {
  id?: number;
  pool_name: string;
  network?: string;
  snapshot_date: string;
  snapshot_epoch: number;
  apr_nominal?: number | null;
  apr_sustainable?: number | null;
  tvl_usd?: number | null;
  volume_24h?: number | null;
  fee_rate?: number | null;
  il_pct?: number | null;
  range_lower?: number | null;
  range_upper?: number | null;
  current_price?: number | null;
  range_efficiency?: number | null;
  score_risk?: number | null;
  score_opportunity?: number | null;
  score_efficiency?: number | null;
  score_volatility?: number | null;
  score_hedge?: number | null;
  score_sustainability?: number | null;
  score_overall?: number | null;
  alert_level?: string | null;
  notes?: string | null;
  raw_report?: string | null;
  source?: string;
  created_at_epoch?: number;
}

export function insertPoolSnapshot(db: Database, snap: PoolSnapshot): number {
  const now = Date.now();
  const result = db.run(
    `INSERT INTO pool_snapshots
      (pool_name, network, snapshot_date, snapshot_epoch, apr_nominal, apr_sustainable,
       tvl_usd, volume_24h, fee_rate, il_pct, range_lower, range_upper, current_price,
       range_efficiency, score_risk, score_opportunity, score_efficiency, score_volatility,
       score_hedge, score_sustainability, score_overall, alert_level, notes, raw_report,
       source, created_at_epoch)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      snap.pool_name,
      snap.network ?? 'base',
      snap.snapshot_date,
      snap.snapshot_epoch,
      snap.apr_nominal ?? null,
      snap.apr_sustainable ?? null,
      snap.tvl_usd ?? null,
      snap.volume_24h ?? null,
      snap.fee_rate ?? null,
      snap.il_pct ?? null,
      snap.range_lower ?? null,
      snap.range_upper ?? null,
      snap.current_price ?? null,
      snap.range_efficiency ?? null,
      snap.score_risk ?? null,
      snap.score_opportunity ?? null,
      snap.score_efficiency ?? null,
      snap.score_volatility ?? null,
      snap.score_hedge ?? null,
      snap.score_sustainability ?? null,
      snap.score_overall ?? null,
      snap.alert_level ?? null,
      snap.notes ?? null,
      snap.raw_report ?? null,
      snap.source ?? 'manual',
      now,
    ]
  );
  return Number(result.lastInsertRowid);
}

export function getLatestSnapshotPerPool(db: Database): PoolSnapshot[] {
  return db.query<PoolSnapshot, []>(`
    SELECT ps.*
    FROM pool_snapshots ps
    INNER JOIN (
      SELECT pool_name, MAX(snapshot_epoch) AS max_epoch
      FROM pool_snapshots
      GROUP BY pool_name
    ) latest ON ps.pool_name = latest.pool_name AND ps.snapshot_epoch = latest.max_epoch
    ORDER BY ps.pool_name
  `).all();
}

export function getPoolHistory(db: Database, poolName: string, limit = 30): PoolSnapshot[] {
  return db.query<PoolSnapshot, [string, number]>(`
    SELECT * FROM pool_snapshots
    WHERE pool_name = ?
    ORDER BY snapshot_epoch DESC
    LIMIT ?
  `).all(poolName, limit);
}

export function getAllPoolNames(db: Database): string[] {
  const rows = db.query<{ pool_name: string }, []>(
    'SELECT DISTINCT pool_name FROM pool_snapshots ORDER BY pool_name'
  ).all();
  return rows.map(r => r.pool_name);
}
