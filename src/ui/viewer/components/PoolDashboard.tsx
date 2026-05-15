import React, { useState, useEffect, useCallback } from 'react';

interface PoolSnapshot {
  id?: number;
  pool_name: string;
  network: string;
  apr_nominal?: number;
  apr_sustainable?: number;
  tvl_usd?: number;
  volume_24h?: number;
  il_pct?: number;
  range_lower?: number;
  range_upper?: number;
  current_price?: number;
  range_efficiency?: number;
  score_risk?: number;
  score_opportunity?: number;
  score_efficiency?: number;
  score_volatility?: number;
  score_hedge?: number;
  score_sustainability?: number;
  score_overall?: number;
  alert_level?: 'baixo' | 'medio' | 'alto' | 'critico';
  notes?: string;
  source?: string;
  created_at?: string;
  snapshot_at?: string;
}

function scoreColor(score: number | undefined): string {
  if (score === undefined || score === null) return '#6b7280';
  if (score >= 80) return '#22c55e';
  if (score >= 60) return '#84cc16';
  if (score >= 40) return '#eab308';
  if (score >= 20) return '#f97316';
  return '#ef4444';
}

function alertColor(level: string | undefined): string {
  switch (level) {
    case 'baixo': return '#22c55e';
    case 'medio': return '#eab308';
    case 'alto': return '#f97316';
    case 'critico': return '#ef4444';
    default: return '#6b7280';
  }
}

function alertLabel(level: string | undefined): string {
  switch (level) {
    case 'baixo': return 'BAIXO';
    case 'medio': return 'MÉDIO';
    case 'alto': return 'ALTO';
    case 'critico': return 'CRÍTICO';
    default: return '—';
  }
}

function formatNumber(n: number | undefined, decimals = 2, suffix = ''): string {
  if (n === undefined || n === null) return '—';
  return n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
}

function formatUSD(n: number | undefined): string {
  if (n === undefined || n === null) return '—';
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(2)}`;
}

function formatTimestamp(ts: string | undefined): string {
  if (!ts) return '—';
  try {
    return new Date(ts).toLocaleString();
  } catch {
    return ts;
  }
}

interface ScoreBarProps {
  label: string;
  score: number | undefined;
}

function ScoreBar({ label, score }: ScoreBarProps) {
  const color = scoreColor(score);
  const pct = score !== undefined && score !== null ? Math.max(0, Math.min(100, score)) : 0;

  return (
    <div style={{ marginBottom: '6px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
        <span style={{ fontSize: '11px', color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          {label}
        </span>
        <span style={{ fontSize: '12px', fontWeight: 600, color }}>
          {score !== undefined && score !== null ? score : '—'}
        </span>
      </div>
      <div style={{
        height: '4px',
        background: 'var(--color-bg)',
        borderRadius: '2px',
        overflow: 'hidden',
      }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: color,
          borderRadius: '2px',
          transition: 'width 0.4s ease',
        }} />
      </div>
    </div>
  );
}

interface PoolHistoryTableProps {
  history: PoolSnapshot[];
  onClose: () => void;
}

function PoolHistoryTable({ history, onClose }: PoolHistoryTableProps) {
  const thStyle: React.CSSProperties = {
    padding: '6px 10px',
    textAlign: 'left',
    fontSize: '11px',
    color: 'var(--color-muted)',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    borderBottom: '1px solid var(--color-surface)',
    whiteSpace: 'nowrap',
  };
  const tdStyle: React.CSSProperties = {
    padding: '6px 10px',
    fontSize: '12px',
    color: 'var(--color-text)',
    borderBottom: '1px solid var(--color-surface)',
    whiteSpace: 'nowrap',
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.6)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
    }} onClick={onClose}>
      <div
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-surface)',
          borderRadius: '10px',
          maxWidth: '900px',
          width: '100%',
          maxHeight: '80vh',
          overflow: 'auto',
          boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px 20px',
          borderBottom: '1px solid var(--color-bg)',
        }}>
          <span style={{ fontWeight: 700, fontSize: '15px', color: 'var(--color-text)' }}>
            {history[0]?.pool_name} — History ({history.length} snapshots)
          </span>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--color-muted)',
              fontSize: '18px',
              lineHeight: 1,
              padding: '2px 6px',
            }}
          >×</button>
        </div>

        {history.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', color: 'var(--color-muted)' }}>
            No history available yet.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={thStyle}>Date</th>
                  <th style={thStyle}>Risk</th>
                  <th style={thStyle}>Opp</th>
                  <th style={thStyle}>Eff</th>
                  <th style={thStyle}>Vol</th>
                  <th style={thStyle}>Hedge</th>
                  <th style={thStyle}>Sust</th>
                  <th style={thStyle}>Overall</th>
                  <th style={thStyle}>APR%</th>
                  <th style={thStyle}>TVL</th>
                  <th style={thStyle}>Alert</th>
                </tr>
              </thead>
              <tbody>
                {history.map((snap, i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? 'transparent' : 'var(--color-bg)' }}>
                    <td style={tdStyle}>{formatTimestamp(snap.snapshot_at || snap.created_at)}</td>
                    <td style={{ ...tdStyle, color: scoreColor(snap.score_risk) }}>{snap.score_risk ?? '—'}</td>
                    <td style={{ ...tdStyle, color: scoreColor(snap.score_opportunity) }}>{snap.score_opportunity ?? '—'}</td>
                    <td style={{ ...tdStyle, color: scoreColor(snap.score_efficiency) }}>{snap.score_efficiency ?? '—'}</td>
                    <td style={{ ...tdStyle, color: scoreColor(snap.score_volatility) }}>{snap.score_volatility ?? '—'}</td>
                    <td style={{ ...tdStyle, color: scoreColor(snap.score_hedge) }}>{snap.score_hedge ?? '—'}</td>
                    <td style={{ ...tdStyle, color: scoreColor(snap.score_sustainability) }}>{snap.score_sustainability ?? '—'}</td>
                    <td style={{ ...tdStyle, color: scoreColor(snap.score_overall), fontWeight: 700 }}>{snap.score_overall ?? '—'}</td>
                    <td style={tdStyle}>{snap.apr_nominal !== undefined ? `${snap.apr_nominal.toFixed(1)}%` : '—'}</td>
                    <td style={tdStyle}>{formatUSD(snap.tvl_usd)}</td>
                    <td style={{ ...tdStyle, color: alertColor(snap.alert_level) }}>
                      {alertLabel(snap.alert_level)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

interface PoolCardProps {
  pool: PoolSnapshot;
  onClick: () => void;
}

function PoolCard({ pool, onClick }: PoolCardProps) {
  const isCritico = pool.alert_level === 'critico';
  const aColor = alertColor(pool.alert_level);

  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--color-surface)',
        border: `1px solid ${isCritico ? aColor + '66' : 'transparent'}`,
        borderRadius: '10px',
        padding: '16px',
        cursor: 'pointer',
        transition: 'box-shadow 0.2s, transform 0.15s',
        boxShadow: isCritico ? `0 0 12px ${aColor}33` : '0 1px 4px rgba(0,0,0,0.08)',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 16px rgba(0,0,0,0.15)';
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-1px)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = isCritico ? `0 0 12px ${aColor}33` : '0 1px 4px rgba(0,0,0,0.08)';
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--color-text)', marginBottom: '4px' }}>
            {pool.pool_name}
          </div>
          <span style={{
            display: 'inline-block',
            padding: '2px 7px',
            background: 'var(--color-accent)',
            color: '#fff',
            borderRadius: '4px',
            fontSize: '10px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            opacity: 0.85,
          }}>
            {pool.network || 'base'}
          </span>
        </div>
        {pool.alert_level && (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '3px 8px',
            background: aColor + '22',
            color: aColor,
            border: `1px solid ${aColor}55`,
            borderRadius: '5px',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.04em',
            animation: isCritico ? 'pulse-border 1.2s ease-in-out infinite' : 'none',
          }}>
            {isCritico && <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: aColor, display: 'inline-block' }} />}
            {alertLabel(pool.alert_level)}
          </span>
        )}
      </div>

      {/* Score bars */}
      <div style={{ marginBottom: '14px' }}>
        <ScoreBar label="Risk" score={pool.score_risk} />
        <ScoreBar label="Opportunity" score={pool.score_opportunity} />
        <ScoreBar label="Efficiency" score={pool.score_efficiency} />
        <ScoreBar label="Volatility" score={pool.score_volatility} />
        <ScoreBar label="Hedge" score={pool.score_hedge} />
        <ScoreBar label="Sustainability" score={pool.score_sustainability} />
        {/* Overall — slightly bolder */}
        <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid var(--color-bg)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
            <span style={{ fontSize: '11px', color: 'var(--color-text)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Overall
            </span>
            <span style={{ fontSize: '14px', fontWeight: 700, color: scoreColor(pool.score_overall) }}>
              {pool.score_overall !== undefined && pool.score_overall !== null ? pool.score_overall : '—'}/100
            </span>
          </div>
          <div style={{
            height: '6px',
            background: 'var(--color-bg)',
            borderRadius: '3px',
            overflow: 'hidden',
          }}>
            <div style={{
              height: '100%',
              width: `${Math.max(0, Math.min(100, pool.score_overall ?? 0))}%`,
              background: scoreColor(pool.score_overall),
              borderRadius: '3px',
              transition: 'width 0.4s ease',
            }} />
          </div>
        </div>
      </div>

      {/* Key metrics */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        gap: '8px',
        marginBottom: '12px',
      }}>
        {[
          { label: 'APR Nom.', value: pool.apr_nominal !== undefined ? `${pool.apr_nominal.toFixed(1)}%` : '—' },
          { label: 'APR Sust.', value: pool.apr_sustainable !== undefined ? `${pool.apr_sustainable.toFixed(1)}%` : '—' },
          { label: 'TVL', value: formatUSD(pool.tvl_usd) },
          { label: 'Vol 24h', value: formatUSD(pool.volume_24h) },
          { label: 'IL%', value: pool.il_pct !== undefined ? `${pool.il_pct.toFixed(2)}%` : '—' },
          { label: 'Range Eff', value: pool.range_efficiency !== undefined ? `${pool.range_efficiency.toFixed(1)}%` : '—' },
        ].map(m => (
          <div key={m.label} style={{
            background: 'var(--color-bg)',
            borderRadius: '6px',
            padding: '6px 8px',
          }}>
            <div style={{ fontSize: '10px', color: 'var(--color-muted)', marginBottom: '2px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {m.label}
            </div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text)' }}>
              {m.value}
            </div>
          </div>
        ))}
      </div>

      {/* Notes */}
      {pool.notes && (
        <div style={{
          fontSize: '11px',
          color: 'var(--color-muted)',
          fontStyle: 'italic',
          marginBottom: '10px',
          lineHeight: 1.4,
        }}>
          {pool.notes}
        </div>
      )}

      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '10px', color: 'var(--color-muted)' }}>
          {formatTimestamp(pool.snapshot_at || pool.created_at)}
        </span>
        <span style={{ fontSize: '10px', color: 'var(--color-accent)', opacity: 0.7 }}>
          click for history →
        </span>
      </div>
    </div>
  );
}

export function PoolDashboard() {
  const [pools, setPools] = useState<PoolSnapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPool, setSelectedPool] = useState<string | null>(null);
  const [history, setHistory] = useState<PoolSnapshot[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchPools = useCallback(async () => {
    try {
      const res = await fetch('/api/pools');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setPools(data.pools ?? []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load pools');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPools();
    const interval = setInterval(fetchPools, 60_000);
    return () => clearInterval(interval);
  }, [fetchPools]);

  const openHistory = useCallback(async (poolName: string) => {
    setSelectedPool(poolName);
    setHistoryLoading(true);
    setHistory([]);
    try {
      const res = await fetch(`/api/pools/${encodeURIComponent(poolName)}/history`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setHistory(data.history ?? []);
    } catch {
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const closeHistory = useCallback(() => {
    setSelectedPool(null);
    setHistory([]);
  }, []);

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Section header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: 'var(--color-text)' }}>
            Pool Dashboard
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--color-muted)' }}>
            Latest snapshots per pool — refreshes every 60s
          </p>
        </div>
        <button
          onClick={() => { setLoading(true); fetchPools(); }}
          style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-surface)',
            borderRadius: '6px',
            padding: '6px 12px',
            fontSize: '12px',
            color: 'var(--color-muted)',
            cursor: 'pointer',
          }}
        >
          ↻ Refresh
        </button>
      </div>

      {/* Loading state */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '48px', color: 'var(--color-muted)' }}>
          Loading pool data…
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div style={{
          background: '#ef444422',
          border: '1px solid #ef444444',
          borderRadius: '8px',
          padding: '16px',
          color: '#ef4444',
          fontSize: '13px',
        }}>
          Failed to load pools: {error}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && pools.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '64px 24px',
          color: 'var(--color-muted)',
        }}>
          <div style={{ fontSize: '40px', marginBottom: '16px' }}>📊</div>
          <h3 style={{ margin: '0 0 8px', fontSize: '16px', color: 'var(--color-text)' }}>
            No pool snapshots yet
          </h3>
          <p style={{ margin: '0 0 20px', fontSize: '13px', lineHeight: 1.6 }}>
            Run a pool analysis to populate this dashboard.
          </p>
          <div style={{
            display: 'inline-block',
            background: 'var(--color-surface)',
            borderRadius: '8px',
            padding: '12px 20px',
            fontSize: '13px',
            color: 'var(--color-text)',
            fontFamily: 'monospace',
          }}>
            /relatorio-pool cbBTC/USDC
          </div>
          <p style={{ margin: '16px 0 0', fontSize: '12px', color: 'var(--color-muted)' }}>
            Scores are automatically persisted after each analysis.
          </p>
        </div>
      )}

      {/* Pool cards grid */}
      {!loading && !error && pools.length > 0 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '16px',
        }}>
          {pools.map(pool => (
            <PoolCard
              key={pool.pool_name}
              pool={pool}
              onClick={() => openHistory(pool.pool_name)}
            />
          ))}
        </div>
      )}

      {/* History modal */}
      {selectedPool && (
        <PoolHistoryTable
          history={historyLoading ? [] : history}
          onClose={closeHistory}
        />
      )}

      {/* Critico pulse animation */}
      <style>{`
        @keyframes pulse-border {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
