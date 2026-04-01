import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import {
  createGame,
  addPlayer,
  removePlayer,
  startGame,
  makeMove,
  getGameStateForPlayer,
} from './gameEngine.js';
import { nodes, TRANSPORT_TYPES, FARE_PER_TURN } from './mapData.js';

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*' },
});

// In-memory game rooms
const rooms = new Map();
// Map socket.id -> { roomId, playerId, playerName }
const socketPlayers = new Map();

// REST endpoint for map data (client uses this to render)
app.get('/api/map', (req, res) => {
  res.json({ nodes, transportTypes: TRANSPORT_TYPES, farePerTurn: FARE_PER_TURN });
});

app.get('/api/rooms', (req, res) => {
  const roomList = [];
  for (const [id, game] of rooms) {
    roomList.push({
      id,
      playerCount: game.players.length,
      maxPlayers: game.settings.maxDetectives + 1,
      status: game.status,
    });
  }
  res.json(roomList);
});

io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`);

  // Create a new room
  socket.on('create_room', ({ playerName }, callback) => {
    const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    const game = createGame(roomId);
    rooms.set(roomId, game);

    const playerId = socket.id;
    const result = addPlayer(game, playerId, playerName);

    if (result.error) {
      callback({ error: result.error });
      return;
    }

    socketPlayers.set(socket.id, { roomId, playerId, playerName });
    socket.join(roomId);

    callback({ roomId });
    io.to(roomId).emit('game_state', getGameStateForPlayer(game, playerId));
  });

  // Join existing room
  socket.on('join_room', ({ roomId, playerName }, callback) => {
    const game = rooms.get(roomId);
    if (!game) {
      callback({ error: 'Room not found' });
      return;
    }

    const playerId = socket.id;
    const result = addPlayer(game, playerId, playerName);

    if (result.error) {
      callback({ error: result.error });
      return;
    }

    socketPlayers.set(socket.id, { roomId, playerId, playerName });
    socket.join(roomId);

    callback({ success: true });

    // Send updated state to all players
    broadcastGameState(roomId);
  });

  // Player ready toggle
  socket.on('toggle_ready', () => {
    const info = socketPlayers.get(socket.id);
    if (!info) return;

    const game = rooms.get(info.roomId);
    if (!game) return;

    const player = game.players.find((p) => p.id === info.playerId);
    if (player) {
      player.ready = !player.ready;
      broadcastGameState(info.roomId);
    }
  });

  // Start game (any player can trigger if all ready)
  socket.on('start_game', (_, callback) => {
    const info = socketPlayers.get(socket.id);
    if (!info) return;

    const game = rooms.get(info.roomId);
    if (!game) return;

    // Check all players are ready
    if (!game.players.every((p) => p.ready)) {
      callback?.({ error: 'Not all players are ready' });
      return;
    }

    const result = startGame(game);
    if (result.error) {
      callback?.({ error: result.error });
      return;
    }

    callback?.({ success: true });
    broadcastGameState(info.roomId);
  });

  // Make a move
  socket.on('make_move', ({ targetNode, transport }, callback) => {
    const info = socketPlayers.get(socket.id);
    if (!info) return;

    const game = rooms.get(info.roomId);
    if (!game) return;

    const result = makeMove(game, info.playerId, targetNode, transport);

    if (result.error) {
      callback?.({ error: result.error });
      return;
    }

    callback?.({ success: true });
    broadcastGameState(info.roomId);

    if (result.gameOver) {
      io.to(info.roomId).emit('game_over', { result: result.result });
    }
  });

  // Disconnect
  socket.on('disconnect', () => {
    const info = socketPlayers.get(socket.id);
    if (info) {
      const game = rooms.get(info.roomId);
      if (game) {
        if (game.status === 'waiting') {
          removePlayer(game, info.playerId);
          broadcastGameState(info.roomId);

          if (game.players.length === 0) {
            rooms.delete(info.roomId);
          }
        }
        // If game in progress, mark player as disconnected but keep them
      }
      socketPlayers.delete(socket.id);
    }
    console.log(`Player disconnected: ${socket.id}`);
  });
});

function broadcastGameState(roomId) {
  const game = rooms.get(roomId);
  if (!game) return;

  // Send personalized state to each player
  for (const player of game.players) {
    const state = getGameStateForPlayer(game, player.id);
    const sockets = io.sockets.adapter.rooms.get(roomId);
    if (sockets) {
      for (const socketId of sockets) {
        const info = socketPlayers.get(socketId);
        if (info && info.playerId === player.id) {
          io.to(socketId).emit('game_state', state);
        }
      }
    }
  }
}

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`HK Scotland Yard server running on port ${PORT}`);
});
