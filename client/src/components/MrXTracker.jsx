import React from 'react';

const TRANSPORT_ICONS = { taxi: '🚕', bus: '🚌', mtr: '🚇' };
const TRANSPORT_COLORS = { taxi: '#f59e0b', bus: '#3b82f6', mtr: '#ef4444' };

// Deduction hint: given fare spent, what transports could it be?
function fareHint(fareSpent) {
  const possible = [];
  if (fareSpent === 5) possible.push('Taxi ($5)');
  if (fareSpent <= 3 && fareSpent >= 1) possible.push(`Bus ($${fareSpent})`);
  if (fareSpent >= 2 && fareSpent <= 5) possible.push(`MTR ($${fareSpent})`);
  // Filter against what transport was actually used (we know it)
  return possible.join(' or ');
}

export default function MrXTracker({ gameState, isMrX }) {
  const history = gameState.mrXHistory || [];
  const revealTurns = new Set(gameState.revealTurns || []);

  return (
    <div style={{ padding: '12px 14px', borderTop: '1px solid #1e293b' }}>
      <div style={{ fontSize: '0.7rem', color: '#64748b', marginBottom: 8, letterSpacing: '0.05em' }}>
        MR. X TRAVEL LOG
      </div>

      {history.length === 0 && (
        <div style={{ fontSize: '0.75rem', color: '#475569' }}>No moves yet.</div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {history.map((entry, i) => {
          const isReveal = revealTurns.has(entry.turn);
          const color = TRANSPORT_COLORS[entry.transport] || '#64748b';
          const icon = TRANSPORT_ICONS[entry.transport] || '?';

          return (
            <div key={i} style={{
              display: 'grid',
              gridTemplateColumns: '24px 1fr auto',
              alignItems: 'center',
              gap: 6,
              padding: '4px 6px',
              borderRadius: 5,
              background: isReveal ? '#1e293b' : 'transparent',
              border: isReveal ? '1px solid #ef444440' : '1px solid transparent',
              fontSize: '0.75rem',
            }}>
              {/* Turn number */}
              <span style={{ color: '#64748b', textAlign: 'right', fontSize: '0.65rem' }}>#{entry.turn}</span>

              {/* Transport + fare spent */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{
                  background: color + '22', border: `1px solid ${color}44`,
                  padding: '1px 5px', borderRadius: 3, fontSize: '0.7rem', color,
                }}>
                  {icon} {entry.transport}
                </span>
                <span style={{ color: '#94a3b8', fontSize: '0.65rem' }}>${entry.fareSpent}</span>
              </div>

              {/* Position (revealed or hidden) */}
              {isReveal && entry.position ? (
                <span style={{ color: '#ef4444', fontWeight: 700, fontSize: '0.7rem' }}>
                  📍 #{entry.position}
                </span>
              ) : isReveal ? (
                <span style={{ color: '#ef444466', fontSize: '0.65rem' }}>REVEAL</span>
              ) : (
                <span style={{ color: '#334155', fontSize: '0.65rem' }}>—</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Deduction tip for detectives */}
      {!isMrX && history.length > 0 && (
        <div style={{
          marginTop: 8, padding: '6px 8px', borderRadius: 5,
          background: '#0f172a', border: '1px solid #334155',
          fontSize: '0.65rem', color: '#64748b',
        }}>
          💡 Tip: $5 spent = must be taxi. $1–3 = bus. $2–5 = could be MTR or taxi.
        </div>
      )}
    </div>
  );
}
