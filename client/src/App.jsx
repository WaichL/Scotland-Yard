import React, { useState, useEffect, useCallback } from 'react';
import { socket } from './socket.js';
import Lobby from './components/Lobby.jsx';
import GameRoom from './components/GameRoom.jsx';
import GameBoard from './components/GameBoard.jsx';

export default function App() {
  const [screen, setScreen] = useState('lobby'); // lobby | room | game
  const [playerName, setPlayerName] = useState('');
  const [roomId, setRoomId] = useState(null);
  const [gameState, setGameState] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    socket.connect();

    socket.on('game_state', (state) => {
      setGameState(state);
      if (state.status === 'playing' || state.status === 'detectives_win' || state.status === 'mrx_wins') {
        setScreen('game');
      } else if (state.status === 'waiting') {
        setScreen('room');
      }
    });

    socket.on('game_over', ({ result }) => {
      // handled via game_state
    });

    socket.on('connect_error', () => {
      setError('Cannot connect to server. Make sure the server is running on port 3001.');
    });

    return () => {
      socket.off('game_state');
      socket.off('game_over');
      socket.off('connect_error');
      socket.disconnect();
    };
  }, []);

  const createRoom = useCallback(() => {
    if (!playerName.trim()) return;
    socket.emit('create_room', { playerName: playerName.trim() }, (res) => {
      if (res.error) {
        setError(res.error);
      } else {
        setRoomId(res.roomId);
        setError(null);
      }
    });
  }, [playerName]);

  const joinRoom = useCallback((code) => {
    if (!playerName.trim()) return;
    socket.emit('join_room', { roomId: code, playerName: playerName.trim() }, (res) => {
      if (res.error) {
        setError(res.error);
      } else {
        setRoomId(code);
        setError(null);
      }
    });
  }, [playerName]);

  const toggleReady = useCallback(() => {
    socket.emit('toggle_ready');
  }, []);

  const startGame = useCallback(() => {
    socket.emit('start_game', null, (res) => {
      if (res?.error) setError(res.error);
    });
  }, []);

  const makeMove = useCallback((targetNode, transport) => {
    socket.emit('make_move', { targetNode, transport }, (res) => {
      if (res?.error) setError(res.error);
    });
  }, []);

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <header style={{
        padding: '12px 24px',
        background: '#1e293b',
        borderBottom: '2px solid #334155',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <h1 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
          <span style={{ color: '#f97316' }}>HK</span> Scotland Yard
        </h1>
        {roomId && (
          <div style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
            Room: <span style={{ color: '#f97316', fontWeight: 700 }}>{roomId}</span>
          </div>
        )}
      </header>

      {error && (
        <div style={{
          padding: '8px 24px',
          background: '#7f1d1d',
          color: '#fca5a5',
          fontSize: '0.85rem',
        }}>
          {error}
          <button
            onClick={() => setError(null)}
            style={{ marginLeft: 12, background: 'none', border: 'none', color: '#fca5a5', cursor: 'pointer', textDecoration: 'underline' }}
          >
            dismiss
          </button>
        </div>
      )}

      <main style={{ flex: 1, display: 'flex' }}>
        {screen === 'lobby' && (
          <Lobby
            playerName={playerName}
            setPlayerName={setPlayerName}
            onCreateRoom={createRoom}
            onJoinRoom={joinRoom}
          />
        )}
        {screen === 'room' && gameState && (
          <GameRoom
            gameState={gameState}
            onToggleReady={toggleReady}
            onStartGame={startGame}
            myId={socket.id}
          />
        )}
        {screen === 'game' && gameState && (
          <GameBoard
            gameState={gameState}
            onMakeMove={makeMove}
            myId={socket.id}
          />
        )}
      </main>
    </div>
  );
}
