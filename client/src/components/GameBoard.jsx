import React, { useState, useCallback } from 'react';
import MapView from './MapView.jsx';
import PlayerPanel from './PlayerPanel.jsx';
import MrXTracker from './MrXTracker.jsx';
import { TRANSPORT_TYPES } from '../mapData.js';

export default function GameBoard({ gameState, onMakeMove, myId }) {
  const [selectedMove, setSelectedMove] = useState(null); // { to, transport }
  const isMyTurn = gameState.currentPlayer?.playerId === myId;
  const isMrX = gameState.myRole === 'mrX';
  const isGameOver = gameState.status === 'detectives_win' || gameState.status === 'mrx_wins';

  const handleNodeClick = useCallback((nodeId) => {
    if (!isMyTurn || isGameOver) return;

    const movesTo = (gameState.validMoves || []).filter((m) => m.to === nodeId);
    if (movesTo.length === 0) return;

    if (movesTo.length === 1) {
      // Only one transport option, move directly
      onMakeMove(movesTo[0].to, movesTo[0].transport);
    } else {
      // Multiple transport options, show picker
      setSelectedMove({ nodeId, options: movesTo });
    }
  }, [isMyTurn, isGameOver, gameState.validMoves, onMakeMove]);

  const handleTransportSelect = useCallback((to, transport) => {
    onMakeMove(to, transport);
    setSelectedMove(null);
  }, [onMakeMove]);

  // Get current player position
  const myPosition = isMrX
    ? gameState.mrX?.position
    : gameState.detectives?.find((d) => d.playerId === myId)?.position;

  return (
    <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
      {/* Left: Map */}
      <div style={{ flex: 1, position: 'relative' }}>
        <MapView
          gameState={gameState}
          myId={myId}
          validMoves={isMyTurn ? gameState.validMoves : []}
          onNodeClick={handleNodeClick}
          myPosition={myPosition}
        />

        {/* Transport picker overlay */}
        {selectedMove && (
          <TransportPicker
            options={selectedMove.options}
            onSelect={handleTransportSelect}
            onCancel={() => setSelectedMove(null)}
          />
        )}

        {/* Turn indicator */}
        <div style={{
          position: 'absolute',
          top: 12,
          left: 12,
          background: '#1e293bdd',
          backdropFilter: 'blur(8px)',
          padding: '8px 16px',
          borderRadius: 8,
          fontSize: '0.85rem',
        }}>
          <span style={{ color: '#94a3b8' }}>Turn </span>
          <span style={{ color: '#f97316', fontWeight: 700 }}>{gameState.turn}</span>
          <span style={{ color: '#94a3b8' }}> / {gameState.maxTurns}</span>
          {isMyTurn && !isGameOver && (
            <span style={{ color: '#4ade80', marginLeft: 12 }}>Your turn!</span>
          )}
        </div>

        {/* Game over overlay */}
        {isGameOver && (
          <div style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#0f172acc',
            backdropFilter: 'blur(4px)',
          }}>
            <div style={{
              background: '#1e293b',
              padding: '32px 48px',
              borderRadius: 16,
              textAlign: 'center',
              border: '2px solid #f97316',
            }}>
              <h2 style={{ fontSize: '1.8rem', marginBottom: 8 }}>
                {gameState.status === 'detectives_win' ? 'Detectives Win!' : 'Mr. X Escapes!'}
              </h2>
              <p style={{ color: '#94a3b8' }}>
                {gameState.status === 'detectives_win'
                  ? 'The fugitive has been caught!'
                  : 'Mr. X has evaded capture for the whole game!'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Right: Info Panel */}
      <div style={{
        width: 280,
        background: '#1e293b',
        borderLeft: '1px solid #334155',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
      }}>
        <PlayerPanel gameState={gameState} myId={myId} />
        <MrXTracker gameState={gameState} isMrX={isMrX} />
      </div>
    </div>
  );
}

function TransportPicker({ options, onSelect, onCancel }) {
  return (
    <div
      style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a99' }}
      onClick={onCancel}
    >
      <div
        style={{ background: '#1e293b', padding: 20, borderRadius: 12, border: '1px solid #475569', minWidth: 240 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: 12 }}>Choose transport to node #{options[0]?.to}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {options.map((opt, i) => {
            const t = TRANSPORT_TYPES[opt.transport] || {};
            return (
              <button
                key={i}
                onClick={() => onSelect(opt.to, opt.transport)}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 14px', borderRadius: 8,
                  border: `2px solid ${t.color || '#475569'}22`,
                  background: '#0f172a', color: t.color || '#e2e8f0',
                  cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem',
                  transition: 'border-color 0.15s',
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = t.color}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = (t.color || '#475569') + '22'}
              >
                <span>{t.icon} {t.name}</span>
                <span style={{ fontSize: '0.85rem', color: '#f97316' }}>${opt.fare}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
