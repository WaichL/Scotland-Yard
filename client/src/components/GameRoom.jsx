import React from 'react';

export default function GameRoom({ gameState, onToggleReady, onStartGame, myId }) {
  const allReady = gameState.players.length >= 2 && gameState.players.every((p) => p.ready);
  const me = gameState.players.find((p) => p.id === myId);

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    }}>
      <div style={{ maxWidth: 500, width: '100%' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: 8 }}>Waiting Room</h2>
        <p style={{ color: '#94a3b8', marginBottom: 24, fontSize: '0.9rem' }}>
          Share the room code with friends. Need 2-6 players.
        </p>

        <div style={{
          background: '#1e293b',
          borderRadius: 12,
          padding: 16,
          marginBottom: 16,
        }}>
          <h3 style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: 12 }}>
            Players ({gameState.players.length}/6)
          </h3>
          {gameState.players.map((p) => (
            <div key={p.id} style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 0',
              borderBottom: '1px solid #334155',
            }}>
              <span>
                {p.name}
                {p.id === myId && <span style={{ color: '#64748b' }}> (you)</span>}
              </span>
              <span style={{
                fontSize: '0.8rem',
                padding: '2px 8px',
                borderRadius: 4,
                background: p.ready ? '#166534' : '#44403c',
                color: p.ready ? '#4ade80' : '#a8a29e',
              }}>
                {p.ready ? 'Ready' : 'Not Ready'}
              </span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={onToggleReady}
            style={{
              flex: 1,
              padding: '10px 20px',
              borderRadius: 8,
              border: 'none',
              fontWeight: 600,
              fontSize: '1rem',
              cursor: 'pointer',
              background: me?.ready ? '#44403c' : '#166534',
              color: me?.ready ? '#a8a29e' : '#4ade80',
            }}
          >
            {me?.ready ? 'Unready' : 'Ready Up'}
          </button>
          <button
            onClick={onStartGame}
            disabled={!allReady}
            style={{
              flex: 1,
              padding: '10px 20px',
              borderRadius: 8,
              border: 'none',
              fontWeight: 600,
              fontSize: '1rem',
              cursor: 'pointer',
              background: allReady ? '#f97316' : '#334155',
              color: allReady ? '#fff' : '#64748b',
            }}
          >
            Start Game
          </button>
        </div>

        <p style={{ color: '#64748b', fontSize: '0.75rem', marginTop: 16, textAlign: 'center' }}>
          One random player will be Mr. X (the fugitive). All others are detectives.
        </p>
      </div>
    </div>
  );
}
