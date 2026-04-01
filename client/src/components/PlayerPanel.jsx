import React from 'react';
import { FARE_PER_TURN, TRANSPORT_TYPES } from '../mapData.js';

const DETECTIVE_COLORS = ['#60a5fa', '#34d399', '#fbbf24', '#f472b6', '#22d3ee'];

export default function PlayerPanel({ gameState, myId }) {
  const isMrX = gameState.myRole === 'mrX';

  const myBudget = isMrX
    ? gameState.mrX?.fareBudget
    : gameState.detectives?.find((d) => d.playerId === myId)?.fareBudget;

  const farePerTurn = gameState.farePerTurn || FARE_PER_TURN;

  return (
    <div style={{ padding: 14, flex: 1, overflowY: 'auto' }}>
      {/* Role banner */}
      <div style={{
        padding: '8px 12px', borderRadius: 8, marginBottom: 12, textAlign: 'center',
        background: isMrX ? '#1a0505' : '#0c1a2e',
        border: `1px solid ${isMrX ? '#ef4444' : '#3b82f6'}`,
      }}>
        <div style={{ fontSize: '0.7rem', color: '#64748b' }}>You are</div>
        <div style={{ fontSize: '1rem', fontWeight: 700, color: isMrX ? '#ef4444' : '#60a5fa' }}>
          {isMrX ? '🕵️ Mr. X  (Fugitive)' : '🔍 Detective'}
        </div>
      </div>

      {/* My budget */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: '0.7rem', color: '#64748b', marginBottom: 4 }}>MY FARE BUDGET</div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 12px', borderRadius: 8,
          background: '#0f172a', border: '1px solid #334155',
        }}>
          <span style={{ fontSize: '1.4rem', fontWeight: 700, color: '#f97316' }}>${myBudget ?? '—'}</span>
          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
            (+${isMrX ? farePerTurn.mrX : farePerTurn.detective} per turn, carries over)
          </span>
        </div>
      </div>

      {/* Fare legend */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: '0.7rem', color: '#64748b', marginBottom: 6 }}>TRANSPORT FARES</div>
        {Object.entries(TRANSPORT_TYPES).map(([key, t]) => (
          <div key={key} style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '4px 8px', borderRadius: 4, marginBottom: 3,
            background: '#0f172a',
          }}>
            <span>{t.icon}</span>
            <span style={{ flex: 1, fontSize: '0.8rem' }}>{t.name}</span>
            <span style={{ fontSize: '0.75rem', color: t.color, fontWeight: 600 }}>{t.fareNote}</span>
          </div>
        ))}
      </div>

      {/* Player list */}
      <div style={{ fontSize: '0.7rem', color: '#64748b', marginBottom: 6 }}>PLAYERS</div>
      {gameState.players?.map((p) => {
        const isCurrent = gameState.currentPlayer?.playerId === p.id;
        const detIdx = gameState.detectives?.findIndex((d) => d.playerId === p.id) ?? -1;
        const det = detIdx >= 0 ? gameState.detectives[detIdx] : null;
        const isMe = p.id === myId;

        return (
          <div key={p.id} style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '5px 8px', borderRadius: 6, marginBottom: 3,
            background: isCurrent ? '#1e293b' : 'transparent',
            border: isCurrent ? '1px solid #3b82f670' : '1px solid transparent',
          }}>
            <div style={{
              width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
              background: p.role === 'mrX' ? '#1a0505' : DETECTIVE_COLORS[detIdx % DETECTIVE_COLORS.length] || '#475569',
              border: `2px solid ${p.role === 'mrX' ? '#ef4444' : '#fff3'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 7, fontWeight: 700, color: '#fff',
            }}>
              {p.role === 'mrX' ? 'X' : detIdx >= 0 ? `D${detIdx + 1}` : '?'}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {p.name}{isMe && <span style={{ color: '#64748b' }}> (you)</span>}
              </div>
              {det && (
                <div style={{ fontSize: '0.65rem', color: '#64748b' }}>
                  ${det.fareBudget} budget{det.stuck ? ' · stuck' : ''}
                </div>
              )}
            </div>

            {isCurrent && (
              <span style={{ fontSize: '0.6rem', background: '#f97316', color: '#fff', padding: '1px 5px', borderRadius: 3, fontWeight: 700 }}>
                TURN
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
