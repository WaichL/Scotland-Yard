/**
 * Hong Kong Scotland Yard Map Data
 * Covers Kowloon + Hong Kong Island
 *
 * Transport types (simplified to 3):
 * - taxi:  Expensive flat rate, goes anywhere connected. HKD ~$24 base (game: $5 flat)
 * - bus:   Cheapest, fixed major routes. HKD ~$3-12 (game: $1-3 by route length)
 * - mtr:   Mid-range, scales with distance. HKD ~$5-22 (game: $2-5 by stops)
 *
 * Fare budget system:
 * - Each player gets $FARE_PER_TURN per turn, unused budget carries over
 * - Mr. X: $8/turn, Detectives: $6/turn (individual)
 * - Mr. X spending amount is visible to detectives (deduction clue)
 */

// --- FARE CONSTANTS ---
export const FARE_PER_TURN = { mrX: 8, detective: 6 };
export const TAXI_FARE = 5; // flat rate regardless of distance
export const BUS_FARE = { short: 1, medium: 2, long: 3 }; // based on route designation
export const MTR_FARE = { short: 2, medium: 3, long: 5 }; // based on MTR stops between stations

export const TRANSPORT_TYPES = {
  taxi: { name: 'Taxi', color: '#f59e0b', icon: '🚕', fare: TAXI_FARE, fareType: 'flat' },
  bus:  { name: 'Bus',  color: '#3b82f6', icon: '🚌', fare: null,      fareType: 'route' },
  mtr:  { name: 'MTR',  color: '#ef4444', icon: '🚇', fare: null,      fareType: 'distance' },
};

// Nodes: id, name, x, y, isMTR
// x,y are positions on a 600x380 canvas (to be calibrated against the map image)
export const nodes = [
  // === KOWLOON ===
  { id: 1,  name: 'Tsim Sha Tsui MTR',    x: 420, y: 320, isMTR: true  },
  { id: 2,  name: 'Star Ferry Pier (TST)',  x: 420, y: 355, isMTR: false },
  { id: 3,  name: 'Nathan Road South',      x: 410, y: 293, isMTR: false },
  { id: 4,  name: 'Harbour City',           x: 383, y: 330, isMTR: false },
  { id: 5,  name: 'Kowloon Park',           x: 400, y: 270, isMTR: false },
  { id: 6,  name: 'East Tsim Sha Tsui MTR', x: 468, y: 328, isMTR: true  },
  { id: 7,  name: 'Salisbury Road',         x: 450, y: 340, isMTR: false },
  { id: 8,  name: 'Jordan MTR',             x: 400, y: 240, isMTR: true  },
  { id: 9,  name: 'Temple Street',          x: 390, y: 220, isMTR: false },
  { id: 10, name: 'Yau Ma Tei MTR',         x: 390, y: 190, isMTR: true  },
  { id: 11, name: 'Jade Market',            x: 380, y: 208, isMTR: false },
  { id: 12, name: "King's Park",            x: 430, y: 228, isMTR: false },
  { id: 13, name: 'Mong Kok MTR',           x: 378, y: 160, isMTR: true  },
  { id: 14, name: "Ladies' Market",         x: 368, y: 145, isMTR: false },
  { id: 15, name: 'Langham Place',          x: 390, y: 150, isMTR: false },
  { id: 16, name: 'Flower Market',          x: 400, y: 130, isMTR: false },
  { id: 17, name: 'Prince Edward MTR',      x: 378, y: 118, isMTR: true  },
  { id: 18, name: 'Sham Shui Po MTR',       x: 358, y: 100, isMTR: true  },
  { id: 19, name: 'Apliu Street',           x: 348, y: 88,  isMTR: false },
  { id: 20, name: 'Cheung Sha Wan',         x: 318, y: 78,  isMTR: false },
  { id: 21, name: 'Hung Hom MTR',           x: 490, y: 290, isMTR: true  },
  { id: 22, name: 'Ho Man Tin MTR',         x: 450, y: 198, isMTR: true  },
  { id: 23, name: 'Whampoa MTR',            x: 500, y: 260, isMTR: true  },
  { id: 24, name: 'Hung Hom Ferry Pier',    x: 510, y: 320, isMTR: false },
  { id: 25, name: 'Kowloon Tong MTR',       x: 428, y: 108, isMTR: true  },
  { id: 26, name: 'Kowloon City',           x: 488, y: 170, isMTR: false },
  { id: 27, name: 'To Kwa Wan',             x: 510, y: 210, isMTR: false },
  { id: 28, name: 'Lok Fu MTR',             x: 448, y: 88,  isMTR: true  },
  { id: 29, name: 'Wong Tai Sin MTR',       x: 488, y: 78,  isMTR: true  },
  { id: 30, name: 'Diamond Hill MTR',       x: 528, y: 78,  isMTR: true  },
  { id: 31, name: 'San Po Kong',            x: 518, y: 128, isMTR: false },
  { id: 32, name: 'Kai Tak',                x: 548, y: 188, isMTR: false },
  { id: 33, name: 'Kwun Tong MTR',          x: 578, y: 118, isMTR: true  },
  { id: 34, name: 'Ngau Tau Kok MTR',       x: 558, y: 98,  isMTR: true  },
  { id: 35, name: 'Lam Tin MTR',            x: 618, y: 148, isMTR: true  },
  { id: 36, name: 'West Kowloon Cultural',  x: 348, y: 340, isMTR: false },
  { id: 37, name: 'Austin MTR',             x: 368, y: 290, isMTR: true  },
  { id: 38, name: 'Nam Cheong MTR',         x: 328, y: 128, isMTR: true  },
  { id: 39, name: 'Lai Chi Kok',            x: 288, y: 88,  isMTR: false },
  { id: 40, name: 'Mei Foo MTR',            x: 278, y: 108, isMTR: true  },
  { id: 81, name: 'TST East Promenade',     x: 480, y: 350, isMTR: false },
  { id: 82, name: 'ICC Tower',              x: 358, y: 308, isMTR: false },
  { id: 83, name: 'Mong Kok East',          x: 418, y: 153, isMTR: false },
  { id: 84, name: 'Tai Kok Tsui',           x: 338, y: 168, isMTR: false },
  { id: 85, name: 'Kowloon Bay MTR',        x: 558, y: 138, isMTR: true  },

  // === HONG KONG ISLAND ===
  { id: 41, name: 'Central MTR',            x: 400, y: 478, isMTR: true  },
  { id: 42, name: 'Central Ferry Pier',     x: 400, y: 448, isMTR: false },
  { id: 43, name: 'IFC Mall',               x: 378, y: 458, isMTR: false },
  { id: 44, name: 'Lan Kwai Fong',          x: 408, y: 498, isMTR: false },
  { id: 45, name: 'SoHo',                   x: 390, y: 508, isMTR: false },
  { id: 46, name: 'Peak Tram Lower',        x: 370, y: 518, isMTR: false },
  { id: 47, name: 'Victoria Peak',          x: 348, y: 578, isMTR: false },
  { id: 48, name: 'Mid-Levels',             x: 378, y: 538, isMTR: false },
  { id: 49, name: 'Admiralty MTR',          x: 440, y: 488, isMTR: true  },
  { id: 50, name: 'Hong Kong Park',         x: 428, y: 508, isMTR: false },
  { id: 51, name: 'Wan Chai MTR',           x: 478, y: 488, isMTR: true  },
  { id: 52, name: 'Wan Chai Ferry Pier',    x: 478, y: 453, isMTR: false },
  { id: 53, name: 'Convention Centre',      x: 488, y: 463, isMTR: false },
  { id: 54, name: 'Wan Chai Market',        x: 490, y: 498, isMTR: false },
  { id: 55, name: 'Causeway Bay MTR',       x: 528, y: 488, isMTR: true  },
  { id: 56, name: 'Times Square',           x: 538, y: 498, isMTR: false },
  { id: 57, name: 'Happy Valley',           x: 508, y: 528, isMTR: false },
  { id: 58, name: 'Victoria Park',          x: 548, y: 478, isMTR: false },
  { id: 59, name: 'Tin Hau MTR',            x: 558, y: 488, isMTR: true  },
  { id: 60, name: 'Fortress Hill MTR',      x: 578, y: 488, isMTR: true  },
  { id: 61, name: 'North Point MTR',        x: 598, y: 488, isMTR: true  },
  { id: 62, name: 'North Point Ferry Pier', x: 608, y: 458, isMTR: false },
  { id: 63, name: 'Quarry Bay MTR',         x: 628, y: 498, isMTR: true  },
  { id: 64, name: 'Taikoo MTR',             x: 648, y: 498, isMTR: true  },
  { id: 65, name: 'Sheung Wan MTR',         x: 358, y: 478, isMTR: true  },
  { id: 66, name: 'Western Market',         x: 348, y: 468, isMTR: false },
  { id: 67, name: 'Sai Ying Pun MTR',       x: 318, y: 488, isMTR: true  },
  { id: 68, name: 'HKU MTR',                x: 288, y: 498, isMTR: true  },
  { id: 69, name: 'Kennedy Town MTR',       x: 258, y: 508, isMTR: true  },
  { id: 70, name: 'Shek Tong Tsui',         x: 278, y: 518, isMTR: false },
  { id: 71, name: 'Pok Fu Lam',             x: 268, y: 558, isMTR: false },
  { id: 72, name: 'Aberdeen',               x: 338, y: 618, isMTR: false },
  { id: 73, name: 'Wong Chuk Hang MTR',     x: 378, y: 598, isMTR: true  },
  { id: 74, name: 'Ocean Park MTR',         x: 408, y: 588, isMTR: true  },
  { id: 75, name: 'Repulse Bay',            x: 448, y: 638, isMTR: false },
  { id: 76, name: 'Stanley',                x: 498, y: 668, isMTR: false },
  { id: 77, name: 'Sai Wan Ho MTR',         x: 648, y: 508, isMTR: true  },
  { id: 78, name: 'Shau Kei Wan MTR',       x: 678, y: 518, isMTR: true  },
  { id: 79, name: 'Chai Wan MTR',           x: 708, y: 538, isMTR: true  },
  { id: 80, name: 'Heng Fa Chuen MTR',      x: 698, y: 528, isMTR: true  },
];

/**
 * Edges: [nodeA, nodeB, transport, busLength?]
 * busLength: 'short'|'medium'|'long' (only for bus edges, sets bus fare tier)
 * MTR fare is calculated dynamically by BFS hop count between MTR stations.
 * Taxi fare is always flat $5.
 */
export const edges = [
  // === TST AREA (taxi) ===
  [1, 2,  'taxi'],
  [1, 3,  'taxi'],
  [1, 4,  'taxi'],
  [1, 6,  'taxi'],
  [1, 7,  'taxi'],
  [2, 4,  'taxi'],
  [2, 7,  'taxi'],
  [2, 36, 'taxi'],
  [3, 5,  'taxi'],
  [4, 36, 'taxi'],
  [4, 82, 'taxi'],
  [5, 8,  'taxi'],
  [5, 12, 'taxi'],
  [6, 7,  'taxi'],
  [6, 21, 'taxi'],
  [6, 81, 'taxi'],
  [7, 81, 'taxi'],
  [36, 37, 'taxi'],
  [36, 82, 'taxi'],
  [37, 82, 'taxi'],

  // === JORDAN / YAU MA TEI (taxi) ===
  [8,  9,  'taxi'],
  [8,  12, 'taxi'],
  [9,  10, 'taxi'],
  [9,  11, 'taxi'],
  [10, 11, 'taxi'],
  [10, 84, 'taxi'],
  [11, 84, 'taxi'],

  // === MONG KOK (taxi) ===
  [13, 14, 'taxi'],
  [13, 15, 'taxi'],
  [13, 83, 'taxi'],
  [14, 15, 'taxi'],
  [14, 84, 'taxi'],
  [15, 16, 'taxi'],
  [15, 83, 'taxi'],
  [16, 17, 'taxi'],
  [83, 22, 'taxi'],
  [83, 26, 'taxi'],

  // === SHAM SHUI PO (taxi) ===
  [18, 19, 'taxi'],
  [19, 20, 'taxi'],
  [20, 39, 'taxi'],
  [39, 40, 'taxi'],
  [38, 84, 'taxi'],

  // === HUNG HOM / HO MAN TIN (taxi) ===
  [21, 23, 'taxi'],
  [21, 24, 'taxi'],
  [22, 12, 'taxi'],
  [22, 83, 'taxi'],
  [23, 24, 'taxi'],
  [23, 27, 'taxi'],

  // === KOWLOON CITY (taxi) ===
  [25, 26, 'taxi'],
  [26, 27, 'taxi'],
  [26, 31, 'taxi'],
  [26, 32, 'taxi'],
  [27, 32, 'taxi'],
  [31, 85, 'taxi'],
  [32, 85, 'taxi'],

  // === EAST KOWLOON (taxi) ===
  [33, 35, 'taxi'],
  [35, 79, 'taxi'], // Lam Tin -> Chai Wan (via taxi through Lei Yue Mun)

  // === CENTRAL (taxi) ===
  [41, 42, 'taxi'],
  [41, 43, 'taxi'],
  [41, 44, 'taxi'],
  [41, 45, 'taxi'],
  [42, 43, 'taxi'],
  [44, 45, 'taxi'],
  [44, 49, 'taxi'],
  [45, 46, 'taxi'],
  [45, 48, 'taxi'],
  [46, 47, 'taxi'],
  [46, 48, 'taxi'],
  [47, 48, 'taxi'],

  // === ADMIRALTY / WAN CHAI (taxi) ===
  [49, 50, 'taxi'],
  [50, 51, 'taxi'],
  [50, 57, 'taxi'],
  [51, 52, 'taxi'],
  [51, 53, 'taxi'],
  [51, 54, 'taxi'],
  [52, 53, 'taxi'],
  [53, 54, 'taxi'],
  [54, 55, 'taxi'],
  [54, 57, 'taxi'],

  // === CAUSEWAY BAY (taxi) ===
  [55, 56, 'taxi'],
  [55, 57, 'taxi'],
  [55, 58, 'taxi'],
  [56, 57, 'taxi'],
  [58, 59, 'taxi'],

  // === NORTH POINT / EASTERN (taxi) ===
  [61, 62, 'taxi'],
  [62, 63, 'taxi'],

  // === SHEUNG WAN / WESTERN (taxi) ===
  [65, 66, 'taxi'],
  [66, 67, 'taxi'],
  [68, 70, 'taxi'],
  [69, 70, 'taxi'],
  [70, 71, 'taxi'],

  // === SOUTHERN (taxi) ===
  [47, 72, 'taxi'],
  [48, 73, 'taxi'],
  [71, 72, 'taxi'],
  [72, 73, 'taxi'],
  [73, 74, 'taxi'],
  [74, 75, 'taxi'],
  [75, 76, 'taxi'],

  // === EASTERN DISTRICT (taxi) ===
  [77, 78, 'taxi'],
  [78, 80, 'taxi'],
  [80, 79, 'taxi'],

  // === TST EAST (taxi) ===
  [81, 21, 'taxi'],
  [81, 7,  'taxi'],

  // =============================================
  // BUS ROUTES
  // short ($1): within same district
  // medium ($2): cross-district on same side of harbor
  // long ($3): cross-harbor or very long route
  // =============================================

  // Within-district Kowloon (short)
  [3,  8,  'bus', 'short'],
  [5,  3,  'bus', 'short'],
  [8,  10, 'bus', 'short'],
  [10, 13, 'bus', 'short'],
  [13, 17, 'bus', 'short'],
  [17, 18, 'bus', 'short'],
  [16, 25, 'bus', 'short'],
  [17, 38, 'bus', 'short'],
  [18, 38, 'bus', 'short'],
  [38, 40, 'bus', 'short'],
  [21, 27, 'bus', 'short'],
  [22, 25, 'bus', 'short'],
  [26, 32, 'bus', 'short'],
  [31, 30, 'bus', 'short'],
  [33, 34, 'bus', 'short'],

  // Cross-district Kowloon (medium)
  [1,  13, 'bus', 'medium'], // TST -> Mong Kok (Nathan Road)
  [1,  18, 'bus', 'medium'], // TST -> Sham Shui Po
  [13, 33, 'bus', 'medium'], // Mong Kok -> Kwun Tong
  [8,  22, 'bus', 'medium'], // Jordan -> Ho Man Tin
  [21, 29, 'bus', 'medium'], // Hung Hom -> Wong Tai Sin

  // Within HK Island (short)
  [41, 49, 'bus', 'short'],
  [49, 51, 'bus', 'short'],
  [51, 55, 'bus', 'short'],
  [55, 59, 'bus', 'short'],
  [59, 61, 'bus', 'short'],
  [61, 63, 'bus', 'short'],
  [63, 64, 'bus', 'short'],
  [41, 65, 'bus', 'short'],
  [65, 67, 'bus', 'short'],
  [67, 68, 'bus', 'short'],
  [68, 69, 'bus', 'short'],

  // Cross-district HK Island (medium)
  [41, 55, 'bus', 'medium'], // Central -> Causeway Bay
  [41, 61, 'bus', 'medium'], // Central -> North Point
  [55, 64, 'bus', 'medium'], // Causeway Bay -> Taikoo
  [41, 76, 'bus', 'medium'], // Central -> Stanley (south side)
  [55, 76, 'bus', 'medium'], // Causeway Bay -> Stanley
  [69, 72, 'bus', 'medium'], // Kennedy Town -> Aberdeen
  [49, 74, 'bus', 'medium'], // Admiralty -> Ocean Park
  [46, 47, 'bus', 'medium'], // Peak Tram area -> Peak
  [47, 72, 'bus', 'medium'], // Peak -> Aberdeen (south)
  [48, 73, 'bus', 'medium'], // Mid-Levels -> Wong Chuk Hang

  // Cross-harbor bus (long - expensive $3)
  [1,  41, 'bus', 'long'],  // TST -> Central (Western Tunnel)
  [1,  49, 'bus', 'long'],  // TST -> Admiralty
  [1,  51, 'bus', 'long'],  // TST -> Wan Chai
  [1,  55, 'bus', 'long'],  // TST -> Causeway Bay
  [21, 55, 'bus', 'long'],  // Hung Hom -> Causeway Bay (Cross-Harbour Tunnel)
  [18, 41, 'bus', 'long'],  // Sham Shui Po -> Central
  [33, 61, 'bus', 'long'],  // Kwun Tong -> North Point (Eastern Tunnel)
  [35, 63, 'bus', 'long'],  // Lam Tin -> Quarry Bay (Eastern Tunnel)

  // =============================================
  // MTR LINES
  // Fare is calculated dynamically by BFS hop count on MTR-only graph
  // =============================================

  // Tsuen Wan Line (Kowloon)
  [1,  8,  'mtr'],  // TST -> Jordan
  [8,  10, 'mtr'],  // Jordan -> Yau Ma Tei
  [10, 13, 'mtr'],  // YMT -> Mong Kok
  [13, 17, 'mtr'],  // MK -> Prince Edward
  [17, 18, 'mtr'],  // PE -> Sham Shui Po
  [18, 38, 'mtr'],  // SSP -> Nam Cheong
  [38, 40, 'mtr'],  // Nam Cheong -> Mei Foo

  // Kwun Tong Line
  [6,  21, 'mtr'],  // East TST -> Hung Hom
  [21, 23, 'mtr'],  // Hung Hom -> Whampoa
  [23, 22, 'mtr'],  // Whampoa -> Ho Man Tin
  [22, 13, 'mtr'],  // Ho Man Tin -> Mong Kok East (simplified)
  [13, 25, 'mtr'],  // MK -> Kowloon Tong
  [25, 28, 'mtr'],  // KT -> Lok Fu
  [28, 29, 'mtr'],  // Lok Fu -> Wong Tai Sin
  [29, 30, 'mtr'],  // WTS -> Diamond Hill
  [30, 85, 'mtr'],  // Diamond Hill -> Kowloon Bay
  [85, 34, 'mtr'],  // KB -> Ngau Tau Kok
  [34, 33, 'mtr'],  // NTK -> Kwun Tong
  [33, 35, 'mtr'],  // KT -> Lam Tin

  // Tuen Ma Line (cross-harbor to Island)
  [37, 1,  'mtr'],  // Austin -> TST
  [37, 8,  'mtr'],  // Austin -> Jordan (branch)

  // Island Line
  [41, 49, 'mtr'],  // Central -> Admiralty
  [49, 51, 'mtr'],  // Admiralty -> Wan Chai
  [51, 55, 'mtr'],  // Wan Chai -> Causeway Bay
  [55, 59, 'mtr'],  // CWB -> Tin Hau
  [59, 60, 'mtr'],  // Tin Hau -> Fortress Hill
  [60, 61, 'mtr'],  // FH -> North Point
  [61, 63, 'mtr'],  // NP -> Quarry Bay
  [63, 64, 'mtr'],  // QB -> Taikoo
  [64, 77, 'mtr'],  // Taikoo -> Sai Wan Ho
  [77, 78, 'mtr'],  // SWH -> Shau Kei Wan
  [78, 80, 'mtr'],  // SKW -> Heng Fa Chuen
  [80, 79, 'mtr'],  // HFC -> Chai Wan

  // Tung Chung / West Island Line (west side)
  [41, 65, 'mtr'],  // Central -> Sheung Wan
  [65, 67, 'mtr'],  // SW -> Sai Ying Pun
  [67, 68, 'mtr'],  // SYP -> HKU
  [68, 69, 'mtr'],  // HKU -> Kennedy Town

  // South Island Line
  [49, 73, 'mtr'],  // Admiralty -> Wong Chuk Hang
  [73, 74, 'mtr'],  // WCH -> Ocean Park

  // Cross-harbor MTR (Tsuen Wan Line)
  [1,  41, 'mtr'],  // TST -> Central (cross-harbor)
];

// Mr. X reveal turns (turn numbers when position is shown)
export const revealTurns = [3, 8, 13, 18, 24];

export const MAX_TURNS = 24;

// Starting positions
export const mrXStartPositions = [5, 14, 26, 32, 54, 58, 66, 72];
export const detectiveStartPositions = [3, 9, 19, 27, 44, 56, 60, 67, 73, 78];
