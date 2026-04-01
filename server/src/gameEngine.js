import {
  nodes,
  edges,
  TRANSPORT_TYPES,
  FARE_PER_TURN,
  TAXI_FARE,
  BUS_FARE,
  MTR_FARE,
  mrXStartPositions,
  detectiveStartPositions,
  revealTurns,
  MAX_TURNS,
} from './mapData.js';

// ---------------------------------------------------------------------------
// Adjacency map
// adj[nodeId] = [{ to, transport, busTier, fare }]
// busTier is 'short'|'medium'|'long' for bus edges (null otherwise)
// fare is pre-computed for taxi and bus; for mtr it is filled in later via BFS
// ---------------------------------------------------------------------------
function buildAdjacency() {
  const adj = {};
  for (const node of nodes) adj[node.id] = [];

  for (const edge of edges) {
    const [a, b, transport, busTier] = edge;

    let fare;
    if (transport === 'taxi') fare = TAXI_FARE;
    else if (transport === 'bus') fare = BUS_FARE[busTier] ?? BUS_FARE.short;
    else fare = null; // MTR: computed dynamically

    const entryAB = { to: b, transport, busTier: busTier || null, fare };
    const entryBA = { to: a, transport, busTier: busTier || null, fare };

    // Avoid duplicate connections for the same transport between same pair
    if (!adj[a].find((e) => e.to === b && e.transport === transport)) {
      adj[a].push(entryAB);
    }
    if (!adj[b].find((e) => e.to === a && e.transport === transport)) {
      adj[b].push(entryBA);
    }
  }
  return adj;
}

export const adjacency = buildAdjacency();

// ---------------------------------------------------------------------------
// MTR hop distance (BFS over MTR edges only)
// Returns number of MTR hops between two MTR-connected nodes, or Infinity
// ---------------------------------------------------------------------------
const mtrNodeIds = new Set(nodes.filter((n) => n.isMTR).map((n) => n.id));

function buildMtrAdjacency() {
  const mtrAdj = {};
  for (const id of mtrNodeIds) mtrAdj[id] = [];
  for (const [a, b, transport] of edges) {
    if (transport === 'mtr') {
      if (!mtrAdj[a]) mtrAdj[a] = [];
      if (!mtrAdj[b]) mtrAdj[b] = [];
      if (!mtrAdj[a].includes(b)) mtrAdj[a].push(b);
      if (!mtrAdj[b].includes(a)) mtrAdj[b].push(a);
    }
  }
  return mtrAdj;
}

const mtrAdjacency = buildMtrAdjacency();

export function mtrHopDistance(fromId, toId) {
  if (fromId === toId) return 0;
  if (!mtrNodeIds.has(fromId) || !mtrNodeIds.has(toId)) return Infinity;

  const visited = new Set([fromId]);
  const queue = [{ id: fromId, hops: 0 }];
  while (queue.length) {
    const { id, hops } = queue.shift();
    for (const neighbor of (mtrAdjacency[id] || [])) {
      if (neighbor === toId) return hops + 1;
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push({ id: neighbor, hops: hops + 1 });
      }
    }
  }
  return Infinity;
}

export function mtrFareForHops(hops) {
  if (hops <= 2) return MTR_FARE.short;
  if (hops <= 5) return MTR_FARE.medium;
  return MTR_FARE.long;
}

// ---------------------------------------------------------------------------
// Valid moves
// Returns [{ to, transport, fare }]
// ---------------------------------------------------------------------------
export function getValidMoves(game, playerId) {
  const isMrX = game.mrX?.playerId === playerId;
  const playerData = isMrX
    ? game.mrX
    : game.detectives.find((d) => d.playerId === playerId);

  if (!playerData) return [];

  const budget = playerData.fareBudget;
  const currentPos = playerData.position;
  const neighbors = adjacency[currentPos] || [];
  const occupiedByDetectives = new Set(game.detectives.map((d) => d.position));

  const seen = new Set(); // dedupe to, transport pairs
  const moves = [];

  for (const { to, transport, fare: baseFare } of neighbors) {
    if (!isMrX && occupiedByDetectives.has(to)) continue;

    let fare = baseFare;
    if (transport === 'mtr') {
      const hops = mtrHopDistance(currentPos, to);
      fare = mtrFareForHops(hops);
    }

    if (fare > budget) continue;

    const key = `${to}:${transport}`;
    if (!seen.has(key)) {
      seen.add(key);
      moves.push({ to, transport, fare });
    }
  }

  return moves;
}

// ---------------------------------------------------------------------------
// Game lifecycle
// ---------------------------------------------------------------------------
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createGame(roomId, settings = {}) {
  return {
    id: roomId,
    status: 'waiting',
    turn: 0,
    currentPlayerIndex: 0, // 0 = Mr. X, 1+ = detectives in order
    players: [],
    mrX: null,
    detectives: [],
    moveHistory: [],
    mrXHistory: [], // { turn, position|null, transport, fareSpent } — visible to detectives
    settings: {
      maxDetectives: settings.maxDetectives || 5,
      revealTurns: settings.revealTurns || revealTurns,
      maxTurns: settings.maxTurns || MAX_TURNS,
      farePerTurn: settings.farePerTurn || FARE_PER_TURN,
    },
  };
}

export function addPlayer(game, playerId, playerName) {
  if (game.status !== 'waiting') return { error: 'Game already started' };
  if (game.players.length >= game.settings.maxDetectives + 1) return { error: 'Game is full' };
  if (game.players.find((p) => p.id === playerId)) return { error: 'Already in game' };
  game.players.push({ id: playerId, name: playerName, role: null, ready: false });
  return { success: true };
}

export function removePlayer(game, playerId) {
  game.players = game.players.filter((p) => p.id !== playerId);
}

export function startGame(game) {
  if (game.players.length < 2) return { error: 'Need at least 2 players' };

  const shuffled = shuffleArray(game.players);
  const mrXPlayer = shuffled[0];
  mrXPlayer.role = 'mrX';

  const mrXStart = shuffleArray(mrXStartPositions)[0];
  const usedPositions = new Set([mrXStart]);

  game.mrX = {
    playerId: mrXPlayer.id,
    position: mrXStart,
    fareBudget: game.settings.farePerTurn.mrX, // starts with one turn's budget
  };

  game.detectives = [];
  const availableStarts = shuffleArray(detectiveStartPositions);

  for (let i = 1; i < shuffled.length; i++) {
    shuffled[i].role = 'detective';
    const startPos = availableStarts.find((p) => !usedPositions.has(p));
    usedPositions.add(startPos);

    game.detectives.push({
      playerId: shuffled[i].id,
      position: startPos,
      fareBudget: game.settings.farePerTurn.detective,
      stuck: false,
    });
  }

  game.status = 'playing';
  game.turn = 1;
  game.currentPlayerIndex = 0;
  game.moveHistory = [];
  game.mrXHistory = [];

  return { success: true };
}

// ---------------------------------------------------------------------------
// Make a move
// ---------------------------------------------------------------------------
export function makeMove(game, playerId, targetNode, transport) {
  if (game.status !== 'playing') return { error: 'Game not in progress' };

  const isMrX = game.mrX.playerId === playerId;
  const currentTurnPlayer = getCurrentPlayer(game);
  if (currentTurnPlayer.playerId !== playerId) return { error: 'Not your turn' };

  const validMoves = getValidMoves(game, playerId);
  const chosen = validMoves.find((m) => m.to === targetNode && m.transport === transport);
  if (!chosen) return { error: 'Invalid move' };

  const playerData = isMrX
    ? game.mrX
    : game.detectives.find((d) => d.playerId === playerId);

  const fromNode = playerData.position;
  const fare = chosen.fare;

  // Deduct fare from budget
  playerData.fareBudget -= fare;
  playerData.position = targetNode;

  // Record move
  game.moveHistory.push({ playerId, from: fromNode, to: targetNode, transport, fare, turn: game.turn });

  // Mr. X travel log visible to detectives (position revealed on reveal turns)
  if (isMrX) {
    const isRevealTurn = game.settings.revealTurns.includes(game.turn);
    game.mrXHistory.push({
      turn: game.turn,
      transport,
      fareSpent: fare, // detectives see how much was spent
      position: isRevealTurn ? targetNode : null,
    });
  }

  const result = checkWinCondition(game);
  if (result) {
    game.status = result;
    return { success: true, gameOver: true, result };
  }

  advanceTurn(game);
  return { success: true };
}

// ---------------------------------------------------------------------------
// Turn management
// ---------------------------------------------------------------------------
function getCurrentPlayer(game) {
  if (game.currentPlayerIndex === 0) return { playerId: game.mrX.playerId, role: 'mrX' };
  const det = game.detectives[game.currentPlayerIndex - 1];
  return { playerId: det.playerId, role: 'detective' };
}

function advanceTurn(game) {
  game.currentPlayerIndex++;

  // Skip stuck detectives (no affordable moves)
  while (game.currentPlayerIndex <= game.detectives.length) {
    const det = game.detectives[game.currentPlayerIndex - 1];
    if (det && getValidMoves(game, det.playerId).length === 0) {
      det.stuck = true;
      game.currentPlayerIndex++;
    } else {
      if (det) det.stuck = false;
      break;
    }
  }

  // All detectives done — new round
  if (game.currentPlayerIndex > game.detectives.length) {
    game.turn++;
    game.currentPlayerIndex = 0;

    // Add fare budget for the new turn to all players
    game.mrX.fareBudget += game.settings.farePerTurn.mrX;
    for (const det of game.detectives) {
      det.fareBudget += game.settings.farePerTurn.detective;
    }

    if (getValidMoves(game, game.mrX.playerId).length === 0) {
      game.status = 'detectives_win';
    }
  }
}

function checkWinCondition(game) {
  for (const det of game.detectives) {
    if (det.position === game.mrX.position) return 'detectives_win';
  }
  if (game.turn > game.settings.maxTurns) return 'mrx_wins';
  if (game.detectives.every((d) => d.stuck)) return 'mrx_wins';
  return null;
}

// ---------------------------------------------------------------------------
// State serialisation (personalised per player)
// ---------------------------------------------------------------------------
export function getGameStateForPlayer(game, playerId) {
  const isMrX = game.mrX?.playerId === playerId;
  const player = game.players.find((p) => p.id === playerId);

  const state = {
    id: game.id,
    status: game.status,
    turn: game.turn,
    maxTurns: game.settings.maxTurns,
    farePerTurn: game.settings.farePerTurn,
    players: game.players.map((p) => ({ id: p.id, name: p.name, role: p.role, ready: p.ready })),
    currentPlayer: game.status === 'playing' ? getCurrentPlayer(game) : null,
    myRole: player?.role || null,
    revealTurns: game.settings.revealTurns,
    mrXHistory: game.mrXHistory || [],
  };

  if (['playing', 'detectives_win', 'mrx_wins'].includes(game.status)) {
    state.detectives = game.detectives.map((d) => ({
      playerId: d.playerId,
      position: d.position,
      fareBudget: d.fareBudget,
      stuck: d.stuck,
    }));

    if (isMrX) {
      state.mrX = {
        position: game.mrX.position,
        fareBudget: game.mrX.fareBudget,
      };
    } else {
      const lastRevealed = [...(game.mrXHistory || [])].reverse().find((h) => h.position !== null);
      state.mrX = {
        position: game.status !== 'playing' ? game.mrX.position : null,
        lastRevealedPosition: lastRevealed?.position || null,
        lastRevealedTurn: lastRevealed?.turn || null,
      };
    }

    if (state.currentPlayer?.playerId === playerId) {
      state.validMoves = getValidMoves(game, playerId);
    }
  }

  return state;
}

export { nodes };
