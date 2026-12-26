// Live world systems v3: rotating events, rival kite-courier, ferry schedule,
// island reputation factions and vehicle liveries. Pure data + functions so
// the Node playtest can verify every rule without a browser.

// --- Rotating live events: a reason to leave the quest route, on a timer ---
// Each event is a place, a countdown and a reward that shrinks as it runs
// out, so choosing the detour (or not) is a real route decision.
export const LIVE_EVENTS = [
  { id: 'market-rush', name: 'Market Rush', icon: '✦', x: 1220, y: 1140, reward: 60,
    blurb: 'Lantern Market pays rush rates — reach the ✦ beacon!' },
  { id: 'storm-rescue', name: 'Storm Rescue', icon: '🆘', x: 960, y: 465, reward: 85,
    blurb: 'A sailor is stranded off Gull Islet — sail to the beacon!' },
  { id: 'ruins-dive', name: 'Ruins Dive', icon: '≋', x: 2380, y: 1420, reward: 80,
    blurb: 'The Sunken Ruins glint at low tide — sail through the arches!' },
  { id: 'volcano-glow', name: 'Volcano Glow', icon: '▲', x: 3010, y: 985, reward: 75,
    blurb: 'Ember Volcano glows — ride the ridge road to the beacon!' },
];
export const EVENT_FIRST_AT = 12; // seconds before the first live event
export const EVENT_ACTIVE_SECONDS = 45;
export const EVENT_GAP_SECONDS = 35;
export function eventForCycle(cycle) {
  return LIVE_EVENTS[((cycle % LIVE_EVENTS.length) + LIVE_EVENTS.length) % LIVE_EVENTS.length];
}
export function eventReward(event, secondsLeft) {
  // Full reward with time to spare, half reward at the last second.
  const frac = Math.max(0, Math.min(1, secondsLeft / EVENT_ACTIVE_SECONDS));
  return Math.round(event.reward * (0.5 + 0.5 * frac));
}

// --- Rival kite-courier: races you to every delivery target ---
// The rival flies straight (kite!), a little slower than par pace, so
// beating par usually beats the rival — and a scenic detour can lose both.
export function rivalSpeed(distance, parSeconds) {
  return distance / Math.max(4, parSeconds * 1.18);
}
export const RIVAL_BONUS = 30;

// --- Ferry schedule: three docks, a timetable you can plan routes around ---
// The ferry sails a fixed loop; where it is depends only on game time, so
// the HUD countdown, the minimap marker and the world boat always agree.
export const FERRY_DOCKS = [
  { id: 'village-dock', name: 'Village Dock', x: 300, y: 1540, landX: 430, landY: 1520, faction: 'home' },
  { id: 'harbor-dock', name: 'Harbor Dock', x: 2320, y: 2440, landX: 2320, landY: 2300, faction: 'shrine' },
  { id: 'ember-dock', name: 'Ember Dock', x: 2620, y: 315, landX: 2640, landY: 455, faction: 'ember' },
];
// Offshore waypoints per leg so the ferry never sails across an island.
export const FERRY_LEGS = [
  [[300, 1540], [420, 2150], [1200, 2400], [1900, 2500], [2320, 2440]],
  [[2320, 2440], [2950, 2555], [3520, 2100], [3520, 900], [3250, 190], [2620, 315]],
  [[2620, 315], [2100, 220], [1300, 190], [620, 130], [260, 260], [170, 760], [180, 1150], [300, 1540]],
];
export const FERRY_SAIL_SECONDS = 20;
export const FERRY_DOCK_SECONDS = 8;
export const FERRY_BASE_FARE = 15;
function legPointAt(leg, frac) {
  const lengths = [];
  let total = 0;
  for (let i = 1; i < leg.length; i++) {
    const len = Math.hypot(leg[i][0] - leg[i - 1][0], leg[i][1] - leg[i - 1][1]);
    lengths.push(len); total += len;
  }
  let want = frac * total;
  for (let i = 0; i < lengths.length; i++) {
    if (want <= lengths[i] || i === lengths.length - 1) {
      const t = lengths[i] === 0 ? 0 : want / lengths[i];
      return {
        x: leg[i][0] + (leg[i + 1][0] - leg[i][0]) * t,
        y: leg[i][1] + (leg[i + 1][1] - leg[i][1]) * t,
        angle: Math.atan2(leg[i + 1][1] - leg[i][1], leg[i + 1][0] - leg[i][0]),
      };
    }
    want -= lengths[i];
  }
  const last = leg[leg.length - 1];
  return { x: last[0], y: last[1], angle: 0 };
}
export function ferryStateAt(time) {
  const cycle = FERRY_DOCKS.length * (FERRY_SAIL_SECONDS + FERRY_DOCK_SECONDS);
  const t = ((time % cycle) + cycle) % cycle;
  const slot = FERRY_SAIL_SECONDS + FERRY_DOCK_SECONDS;
  const index = Math.floor(t / slot);
  const within = t - index * slot;
  const from = FERRY_DOCKS[index];
  const to = FERRY_DOCKS[(index + 1) % FERRY_DOCKS.length];
  if (within < FERRY_DOCK_SECONDS) {
    return {
      phase: 'docked', from, to, x: from.x, y: from.y, angle: 0.4,
      departsIn: FERRY_DOCK_SECONDS - within, arrivesIn: FERRY_DOCK_SECONDS - within + FERRY_SAIL_SECONDS,
    };
  }
  const frac = (within - FERRY_DOCK_SECONDS) / FERRY_SAIL_SECONDS;
  const point = legPointAt(FERRY_LEGS[index], frac);
  return {
    phase: 'sailing', from, to, x: point.x, y: point.y, angle: point.angle,
    departsIn: 0, arrivesIn: (1 - frac) * FERRY_SAIL_SECONDS,
  };
}

// --- Island reputation: each isle remembers your deliveries ---
// Trusted couriers ride the ferry cheap; Gull Islet pays pearl bonuses.
export const FACTIONS = [
  { id: 'home', name: 'Home Isle', icon: '⌂', landmarks: ['village', 'market', 'windmill', 'orchard'] },
  { id: 'ember', name: 'Ember Isle', icon: '▲', landmarks: ['observatory', 'volcano', 'ruins'] },
  { id: 'shrine', name: 'Shrine Isle', icon: '◆', landmarks: ['harbor', 'shrine'] },
  { id: 'gull', name: 'Gull Islet', icon: '♜', landmarks: ['lighthouse'] },
];
export function factionForLandmark(landmarkId) {
  const faction = FACTIONS.find((f) => f.landmarks.includes(landmarkId));
  return faction ? faction.id : 'home';
}
export function reputationTier(points) {
  if (points >= 7) return { name: 'Champion', perk: 'ferry rides free' };
  if (points >= 4) return { name: 'Trusted', perk: 'ferry fare ¢5, pearl bonus' };
  if (points >= 2) return { name: 'Known', perk: 'locals wave you through' };
  return { name: 'Stranger', perk: 'deliver here to be known' };
}
export function ferryFare(reputationPoints) {
  if (reputationPoints >= 7) return 0;
  if (reputationPoints >= 4) return 5;
  return FERRY_BASE_FARE;
}
export function pearlBonusCoins(gullReputation) {
  return gullReputation >= 4 ? 18 : 12;
}

// --- Vehicle liveries: press C to repaint scooter + boat together ---
export const PAINTS = [
  { name: 'Coral', scooter: '#e4574d', boat: '#1f9e8f' },
  { name: 'Sunset Gold', scooter: '#f2a007', boat: '#e4574d' },
  { name: 'Violet', scooter: '#7c5cbf', boat: '#31556e' },
  { name: 'Lagoon', scooter: '#1f9e8f', boat: '#4dabf7' },
];
export function paintAt(index) {
  return PAINTS[((index % PAINTS.length) + PAINTS.length) % PAINTS.length];
}
