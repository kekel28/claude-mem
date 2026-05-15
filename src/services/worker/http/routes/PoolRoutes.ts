/**
 * Pool Routes
 *
 * DeFi pool snapshot API — save and retrieve pool metrics captured by the defi-quant skill.
 */

import express, { Request, Response } from 'express';
import { z } from 'zod';
import { Database } from 'bun:sqlite';
import { BaseRouteHandler } from '../BaseRouteHandler.js';
import { validateBody } from '../middleware/validateBody.js';
import {
  insertPoolSnapshot,
  getLatestSnapshotPerPool,
  getPoolHistory,
  getAllPoolNames,
} from '../../../sqlite/pools/index.js';

const snapshotSchema = z.object({
  pool_name: z.string().min(1),
  network: z.string().optional(),
  snapshot_date: z.string().optional(),
  apr_nominal: z.number().nullable().optional(),
  apr_sustainable: z.number().nullable().optional(),
  tvl_usd: z.number().nullable().optional(),
  volume_24h: z.number().nullable().optional(),
  fee_rate: z.number().nullable().optional(),
  il_pct: z.number().nullable().optional(),
  range_lower: z.number().nullable().optional(),
  range_upper: z.number().nullable().optional(),
  current_price: z.number().nullable().optional(),
  range_efficiency: z.number().nullable().optional(),
  score_risk: z.number().int().min(0).max(100).nullable().optional(),
  score_opportunity: z.number().int().min(0).max(100).nullable().optional(),
  score_efficiency: z.number().int().min(0).max(100).nullable().optional(),
  score_volatility: z.number().int().min(0).max(100).nullable().optional(),
  score_hedge: z.number().int().min(0).max(100).nullable().optional(),
  score_sustainability: z.number().int().min(0).max(100).nullable().optional(),
  score_overall: z.number().int().min(0).max(100).nullable().optional(),
  alert_level: z.enum(['baixo', 'medio', 'alto', 'critico']).nullable().optional(),
  notes: z.string().nullable().optional(),
  raw_report: z.string().nullable().optional(),
  source: z.string().optional(),
});

export class PoolRoutes extends BaseRouteHandler {
  constructor(private db: Database) {
    super();
  }

  setupRoutes(app: express.Application): void {
    app.post('/api/pools/snapshot', validateBody(snapshotSchema), this.wrapHandler(this.saveSnapshot.bind(this)));
    app.get('/api/pools', this.wrapHandler(this.listPools.bind(this)));
    app.get('/api/pools/names', this.wrapHandler(this.getNames.bind(this)));
    app.get('/api/pools/:name/history', this.wrapHandler(this.getHistory.bind(this)));
  }

  private saveSnapshot(req: Request, res: Response): void {
    const body = req.body as z.infer<typeof snapshotSchema>;
    const now = new Date();
    const id = insertPoolSnapshot(this.db, {
      ...body,
      snapshot_date: body.snapshot_date ?? now.toISOString().slice(0, 10),
      snapshot_epoch: Math.floor(now.getTime() / 1000),
    });
    res.status(201).json({ id });
  }

  private listPools(_req: Request, res: Response): void {
    const snapshots = getLatestSnapshotPerPool(this.db);
    res.json({ pools: snapshots });
  }

  private getNames(_req: Request, res: Response): void {
    const names = getAllPoolNames(this.db);
    res.json({ names });
  }

  private getHistory(req: Request, res: Response): void {
    const name = decodeURIComponent(req.params.name);
    const limit = Math.min(parseInt(req.query.limit as string || '30', 10), 200);
    const history = getPoolHistory(this.db, name, limit);
    res.json({ pool: name, history });
  }
}
