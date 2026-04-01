import React, { useState } from 'react';

const inputStyle = {
  padding: '10px 14px',
  borderRadius: 8,
  border: '1px solid #475569',
  background: '#1e293b',
  color: '#e2e8f0',
  fontSize: '1rem',
  width: '100%',
};

const btnStyle = {
  padding: '10px 20px',
  borderRadius: 8,
  border: 'none',
  fontWeight: 600,
  fontSize: '1rem',
  cursor: 'pointer',
  transition: 'background 0.2s',
};

export default function Lobby({ playerName, setPlayerName, onCreateRoom, onJoinRoom }) {
  const [joinCode, setJoinCode] = useState('');

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    }}>
      <div style={{
        maxWidth: 400,
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}>
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: '2rem', marginBottom: 8 }}>
            <span style={{ color: '#f97316' }}>HK</span> Scotland Yard
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
            A Hong Kong version of the classic detective board game
          </p>
        </div>

        <div>
          <label style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: 4, display: 'block' }}>
            Your Name
          </label>
          <input
            style={inputStyle}
            placeholder="Enter your name..."
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            maxLength={20}
          />
        </div>

        <button
          style={{ ...btnStyle, background: '#f97316', color: '#fff' }}
          onClick={onCreateRoom}
          disabled={!playerName.trim()}
        >
          Create New Room
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ flex: 1, height: 1, background: '#475569' }} />
          <span style={{ color: '#64748b', fontSize: '0.8rem' }}>OR</span>
          <div style={{ flex: 1, height: 1, background: '#475569' }} />
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <input
            style={{ ...inputStyle, flex: 1 }}
            placeholder="Room code..."
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            maxLength={6}
          />
          <button
            style={{ ...btnStyle, background: '#3b82f6', color: '#fff' }}
            onClick={() => onJoinRoom(joinCode)}
            disabled={!playerName.trim() || !joinCode.trim()}
          >
            Join
          </button>
        </div>
      </div>
    </div>
  );
}
