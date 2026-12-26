// Courier systems: par-time scoring, combo chain, ranks, upgrades, grades.
// v3 grade also counts live events won and rival kite-courier wins.
// Pure functions only, imported by the Node playtest as well as the game.
import { QUESTS, UPGRADES } from './config.js';

export function comboMultiplier(chain) {
  return 1 + Math.min(5, Math.max(0, chain)) * 0.2; // x1.0 .. x2.0
}
export function deliveryScore(quest, elapsedSeconds, chain, hasSatchel = false) {
  const underPar = Math.max(0, quest.parSeconds - elapsedSeconds);
  const parBonus = Math.round(underPar * (hasSatchel ? 4.5 : 3));
  const base = quest.reward + parBonus;
  const total = Math.round(base * comboMultiplier(chain));
  return { reward: quest.reward, parBonus, total, beatPar: elapsedSeconds <= quest.parSeconds };
}
export function rankFor(delivered, discoveredCount) {
  const score = delivered * 2 + discoveredCount;
  if (score >= 26) return 'Festival Courier ★';
  if (score >= 19) return 'Tide Runner';
  if (score >= 12) return 'Isle Courier';
  if (score >= 6) return 'Parcel Runner';
  return 'New Courier';
}
export function finalGrade({ coins, pearls, postcards, discoveredCount, totalSeconds, eventsWon = 0, rivalBeaten = 0 }) {
  const points = coins + pearls * 18 + postcards * 25 + discoveredCount * 30
    + eventsWon * 40 + rivalBeaten * 25
    + Math.max(0, 900 - totalSeconds);
  if (points >= 1900) return 'S';
  if (points >= 1500) return 'A';
  if (points >= 1100) return 'B';
  return 'C';
}
export function buyUpgrade(state, upgradeId) {
  const upgrade = UPGRADES.find((u) => u.id === upgradeId);
  if (!upgrade) return { ok: false, reason: 'unknown upgrade' };
  if (state.upgrades.has(upgradeId)) return { ok: false, reason: 'already owned' };
  if (state.coins < upgrade.cost) return { ok: false, reason: 'not enough coins' };
  state.coins -= upgrade.cost;
  state.upgrades.add(upgradeId);
  return { ok: true, upgrade };
}
export function speedMultiplier(state, vehicle) {
  if (vehicle === 'scooter' && state.upgrades.has('turbo')) return 1.18;
  if (vehicle === 'boat' && state.upgrades.has('sail')) return 1.18;
  return 1;
}
export function comboWindowSeconds(state) {
  return state.upgrades.has('satchel') ? 42 : 30;
}
export function questChainIsConnected() {
  // Each delivery starts where the previous one ended: one grand tour.
  for (let i = 1; i < QUESTS.length; i++) {
    if (QUESTS[i].from !== QUESTS[i - 1].to) return false;
  }
  return true;
}
export function totalQuestReward() {
  return QUESTS.reduce((sum, q) => sum + q.reward, 0);
}
