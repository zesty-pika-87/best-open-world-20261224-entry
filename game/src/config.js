// Tideward Isles tuning table: world size, palette, landmarks and quests.
export const WORLD = { width: 3400, height: 2500, viewWidth: 1280, viewHeight: 720 };
export const PALETTE = {
  sea: '#1b7f9e', seaDeep: '#14637f', foam: '#bfeef2', sand: '#f2d492',
  grass: '#58b368', grassDark: '#3f9950', forest: '#2e7d46', road: '#e8c98a',
  roofRed: '#d9534f', roofTeal: '#1f9e8f', roofGold: '#e9a13b', wall: '#fff3d6',
  ink: '#17323f', panel: 'rgba(18,42,54,0.88)', accent: '#ffb703', coral: '#ff6b5e',
};
export const ISLANDS = [
  { x: 1100, y: 1250, rx: 830, ry: 790 },
  { x: 2620, y: 900, rx: 650, ry: 560 },
  { x: 2550, y: 1980, rx: 610, ry: 410 },
];
export const BRIDGES = [
  { x1: 1880, y1: 1020, x2: 2020, y2: 1080 },
  { x1: 2500, y1: 1420, x2: 2600, y2: 1620 },
];
export const LANDMARKS = [
  { id: 'village', name: 'Coral Village', x: 800, y: 1420, icon: '⌂' },
  { id: 'market', name: 'Lantern Market', x: 1180, y: 1120, icon: '✦' },
  { id: 'lighthouse', name: 'Gull Lighthouse', x: 430, y: 620, icon: '♜' },
  { id: 'orchard', name: 'Palm Orchard', x: 1450, y: 1650, icon: '♣' },
  { id: 'observatory', name: 'Star Observatory', x: 2680, y: 640, icon: '★' },
  { id: 'volcano', name: 'Ember Volcano', x: 2980, y: 1080, icon: '▲' },
  { id: 'harbor', name: 'Turtle Harbor', x: 2250, y: 2050, icon: '⚓' },
  { id: 'shrine', name: 'Sky Shrine', x: 2820, y: 1880, icon: '◆' },
];
export const QUESTS = [
  { from: 'market', to: 'lighthouse', parcel: 'a crate of lantern oil', reward: 40 },
  { from: 'lighthouse', to: 'orchard', parcel: 'a bundle of signal flags', reward: 45 },
  { from: 'orchard', to: 'observatory', parcel: 'a basket of starfruit', reward: 60 },
  { from: 'observatory', to: 'harbor', parcel: 'a brass tide chart', reward: 65 },
  { from: 'harbor', to: 'shrine', parcel: 'a string of prayer bells', reward: 70 },
  { from: 'shrine', to: 'village', parcel: 'the festival sun kite', reward: 100 },
];
export const ROADS = [
  [[800, 1420], [1000, 1280], [1180, 1120], [1500, 1080], [1950, 1050], [2350, 900], [2680, 640]],
  [[1180, 1120], [850, 900], [430, 620]],
  [[1180, 1120], [1320, 1420], [1450, 1650]],
  [[2350, 900], [2750, 1000], [2980, 1080]],
  [[2550, 1450], [2550, 1800], [2820, 1880]],
  [[2550, 1800], [2250, 2050]],
  [[800, 1420], [1450, 1650]],
];
export const SPEEDS = { walk: 235, sprint: 360, scooter: 560, boat: 430, swim: 120 };
export function landmarkById(id) { return LANDMARKS.find((l) => l.id === id); }
