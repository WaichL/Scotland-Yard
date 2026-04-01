import React, { useState, useRef, useCallback, useEffect } from 'react';
import { MAP_NODES, MAP_EDGES, TRANSPORT_TYPES } from '../mapData.js';

const TRANSPORT_COLORS = {
  taxi: '#f59e0b',
  bus:  '#3b82f6',
  mtr:  '#ef4444',
};

const DETECTIVE_COLORS = ['#60a5fa', '#34d399', '#fbbf24', '#f472b6', '#22d3ee'];

// The SVG canvas size — nodes are positioned on this grid
const SVG_W = 800;
const SVG_H = 720;

export default function MapView({ gameState, myId, validMoves, onNodeClick, myPosition }) {
  const svgRef = useRef(null);
  const [viewBox, setViewBox] = useState({ x: 150, y: 60, w: 600, h: 680 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [hoveredNode, setHoveredNode] = useState(null);

  const validTargets = new Set((validMoves || []).map((m) => m.to));

  // Pan
  const handleMouseDown = useCallback((e) => {
    if (e.button === 0) { setIsPanning(true); setPanStart({ x: e.clientX, y: e.clientY }); }
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (!isPanning) return;
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const sx = viewBox.w / rect.width;
    const sy = viewBox.h / rect.height;
    const dx = (e.clientX - panStart.x) * sx;
    const dy = (e.clientY - panStart.y) * sy;
    setViewBox((vb) => ({ ...vb, x: vb.x - dx, y: vb.y - dy }));
    setPanStart({ x: e.clientX, y: e.clientY });
  }, [isPanning, panStart, viewBox]);

  const handleMouseUp = useCallback(() => setIsPanning(false), []);

  // Zoom
  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const scale = e.deltaY > 0 ? 1.12 : 0.9;
    setViewBox((vb) => {
      const nw = Math.min(SVG_W, Math.max(200, vb.w * scale));
      const nh = Math.min(SVG_H, Math.max(200, vb.h * scale));
      return { x: vb.x + (vb.w - nw) / 2, y: vb.y + (vb.h - nh) / 2, w: nw, h: nh };
    });
  }, []);

  // Center on player when position changes
  useEffect(() => {
    if (myPosition) {
      const node = MAP_NODES.find((n) => n.id === myPosition);
      if (node) setViewBox((vb) => ({ ...vb, x: node.x - vb.w / 2, y: node.y - vb.h / 2 }));
    }
  }, [myPosition]);

  const detectives = gameState.detectives || [];
  const isMrX = gameState.myRole === 'mrX';
  const mrXPos = isMrX ? gameState.mrX?.position : null;
  const mrXLastRevealed = !isMrX ? gameState.mrX?.lastRevealedPosition : null;

  // Build a lookup for valid moves: nodeId -> fare
  const validMoveFares = {};
  for (const m of (validMoves || [])) {
    if (!validMoveFares[m.to] || m.fare < validMoveFares[m.to]) {
      validMoveFares[m.to] = m.fare; // show cheapest option fare
    }
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
      style={{ width: '100%', height: '100%', cursor: isPanning ? 'grabbing' : 'grab' }}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Real HK map as background */}
      <image
        href="/hk-map.png"
        x={0} y={0}
        width={SVG_W} height={SVG_H}
        preserveAspectRatio="xMidYMid meet"
        opacity={0.85}
      />

      {/* Dark overlay so game elements pop */}
      <rect x={0} y={0} width={SVG_W} height={SVG_H} fill="#0f172a" opacity={0.45} />

      {/* Harbor label */}
      <text x={490} y={415} textAnchor="middle" fill="#7dd3fc" opacity={0.5} fontSize={11} fontStyle="italic">
        Victoria Harbour
      </text>

      {/* Edges */}
      {MAP_EDGES.map(([a, b, transport], i) => {
        const na = MAP_NODES.find((n) => n.id === a);
        const nb = MAP_NODES.find((n) => n.id === b);
        if (!na || !nb) return null;
        const color = TRANSPORT_COLORS[transport] || '#475569';
        const isMTR = transport === 'mtr';
        const isBus = transport === 'bus';
        return (
          <line
            key={`e${i}`}
            x1={na.x} y1={na.y} x2={nb.x} y2={nb.y}
            stroke={color}
            strokeWidth={isMTR ? 2.5 : isBus ? 1.8 : 1.2}
            strokeOpacity={isMTR ? 0.55 : 0.35}
            strokeDasharray={isBus ? '4,3' : isMTR ? '0' : '2,4'}
          />
        );
      })}

      {/* Nodes */}
      {MAP_NODES.map((node) => {
        const isValid = validTargets.has(node.id);
        const isHovered = hoveredNode === node.id;
        const isMyPos = node.id === myPosition;
        const detectiveHere = detectives.find((d) => d.position === node.id);
        const isMrXHere = mrXPos === node.id;
        const isLastRevealed = mrXLastRevealed === node.id;
        const fare = validMoveFares[node.id];

        const r = isValid ? (node.isMTR ? 8 : 7) : (node.isMTR ? 5 : 3.5);

        let fill = node.isMTR ? '#7f1d1d' : '#334155';
        let stroke = node.isMTR ? '#ef444488' : '#47556988';
        let strokeW = 1;

        if (isValid) { fill = '#f97316'; stroke = '#fdba74'; strokeW = 2; }
        if (isMyPos && !isMrXHere && !detectiveHere) { stroke = '#f97316'; strokeW = 2.5; }

        return (
          <g key={node.id}>
            {/* Pulse ring on valid targets */}
            {isValid && (
              <circle cx={node.x} cy={node.y} r={r + 3} fill="none" stroke="#f97316" strokeWidth={1} opacity={0.6}>
                <animate attributeName="r" from={r + 1} to={r + 8} dur="1.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" from={0.7} to={0} dur="1.8s" repeatCount="indefinite" />
              </circle>
            )}

            {/* Ghost ring for last revealed Mr. X position */}
            {isLastRevealed && !isMrXHere && (
              <circle cx={node.x} cy={node.y} r={11} fill="#ef444422" stroke="#ef4444" strokeWidth={1.5} strokeDasharray="3,3" opacity={0.7} />
            )}

            {/* Node circle */}
            <circle
              cx={node.x} cy={node.y}
              r={isHovered && isValid ? r + 2 : r}
              fill={fill} stroke={stroke} strokeWidth={strokeW}
              style={{ cursor: isValid ? 'pointer' : 'default', transition: 'r 0.1s' }}
              onClick={() => onNodeClick(node.id)}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
            />

            {/* Detective token */}
            {detectiveHere && (() => {
              const di = detectives.indexOf(detectiveHere);
              return (
                <g>
                  <circle cx={node.x} cy={node.y} r={10} fill={DETECTIVE_COLORS[di % DETECTIVE_COLORS.length]} stroke="#fff" strokeWidth={2} />
                  <text x={node.x} y={node.y + 1} textAnchor="middle" dominantBaseline="middle" fill="#fff" fontSize={7} fontWeight={700}>D{di + 1}</text>
                </g>
              );
            })()}

            {/* Mr. X token (visible only to Mr. X) */}
            {isMrXHere && (
              <g>
                <circle cx={node.x} cy={node.y} r={10} fill="#111827" stroke="#ef4444" strokeWidth={2} />
                <text x={node.x} y={node.y + 1} textAnchor="middle" dominantBaseline="middle" fill="#ef4444" fontSize={9} fontWeight={700}>X</text>
              </g>
            )}

            {/* Fare badge on valid moves */}
            {isValid && fare !== undefined && (
              <g>
                <rect x={node.x + r + 1} y={node.y - 8} width={18} height={10} rx={3} fill="#0f172a" opacity={0.85} />
                <text x={node.x + r + 10} y={node.y - 1} textAnchor="middle" fill="#f97316" fontSize={7} fontWeight={700}>${fare}</text>
              </g>
            )}

            {/* Hover label */}
            {isHovered && (
              <g>
                <rect x={node.x - 62} y={node.y - r - 20} width={124} height={15} rx={4} fill="#0f172aee" />
                <text x={node.x} y={node.y - r - 9} textAnchor="middle" fill="#e2e8f0" fontSize={8} fontWeight={500}>
                  {node.name}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
