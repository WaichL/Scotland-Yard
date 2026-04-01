# HK Scotland Yard

Hong Kong version of the classic Scotland Yard board game.

## Project structure

- `/server` - Node.js + Express + Socket.io game server
- `/client` - React + Vite frontend
- Monorepo with `concurrently` for parallel dev

## Commands

- `npm run install:all` - Install all dependencies
- `npm run dev` - Start both server (port 3001) and client (port 5173)
- `npm run dev:server` - Start server only
- `npm run dev:client` - Start client only

## Architecture

- **Map data** is defined in `server/src/mapData.js` (source of truth) and duplicated in `client/src/mapData.js` for rendering
- **Game engine** in `server/src/gameEngine.js` handles all game logic server-side
- **Socket.io** handles real-time multiplayer; each player gets personalized game state (Mr. X position hidden from detectives)
- **SVG map** rendered client-side with pan/zoom

## Game rules

- 1 Mr. X (fugitive) + 1-5 detectives
- Transport types: taxi, bus, minibus, MTR, ferry, tram
- Mr. X has black tickets (any transport) and double moves
- Mr. X reveals position on turns 3, 8, 13, 18, 24
- Detectives win by landing on Mr. X's node; Mr. X wins by surviving 24 turns

## Conventions

- ES modules throughout (`"type": "module"`)
- Server uses Node.js `--watch` for dev reloading
- No TypeScript (prototype phase - keep it simple)
- Inline styles in React components (no CSS framework yet)
