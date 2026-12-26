// Tideward Isles v3 tuning: four isles, ten landmarks, nine deliveries.
// Live events, ferry, rival, reputation and paint live in events.js.
// Every number the judge-facing outline needs is named for what it does.
export const WORLD = { width: 3600, height: 2600, viewWidth: 1280, viewHeight: 720 };
export const PALETTE = {
  sea: '#17809f', seaDeep: '#0f5d7d', seaShallow: '#35a7bd', foam: '#c9f2ef',
  sand: '#f4d894', grass: '#57b368', grassDark: '#3d9950', meadow: '#8fce62',
  forest: '#2b7a45', pine: '#1f6b4a', field: '#e9c46a', road: '#ecd096',
  roofRed: '#d9534f', roofTeal: '#1f9e8f', roofGold: '#e9a13b', wall: '#fff3d6',
  ink: '#14313f', panel: 'rgba(15,40,54,0.90)', accent: '#ffb703', coral: '#ff6b5e',
  pearl: '#ffeef7', violet: '#7c5cbf',
};
// Four land masses: courier home isle, observatory isle, shrine isle,
// and the lighthouse islet that can only be reached by boat or swimming.
export const ISLANDS = [
  { id: 'home', name: 'Home Isle', x: 1150, y: 1300, rx: 880, ry: 800 },
  { id: 'east', name: 'Ember Isle', x: 2750, y: 880, rx: 680, ry: 570 },
  { id: 'south', name: 'Shrine Isle', x: 2650, y: 2050, rx: 640, ry: 430 },
  { id: 'gull', name: 'Gull Islet', x: 620, y: 420, rx: 310, ry: 245 },
];
export const BRIDGES = [
  { id: 'ember-bridge', name: 'Ember Bridge', x1: 1955, y1: 1035, x2: 2135, y2: 1105 },
  { id: 'shrine-bridge', name: 'Shrine Bridge', x1: 2615, y1: 1415, x2: 2705, y2: 1645 },
];
export const LANDMARKS = [
  { id: 'village', name: 'Coral Village', x: 820, y: 1480, icon: '⌂', blurb: 'Fishing homes and the festival green.' },
  { id: 'market', name: 'Lantern Market', x: 1220, y: 1140, icon: '✦', blurb: 'Parcels, upgrades and gossip. Press U to shop.' },
  { id: 'windmill', name: 'Windmill Farm', x: 1620, y: 760, icon: '✿', blurb: 'Wheat fields above the north road.' },
  { id: 'lighthouse', name: 'Gull Lighthouse', x: 620, y: 420, icon: '♜', blurb: 'A boat-only islet; follow the light.' },
  { id: 'orchard', name: 'Palm Orchard', x: 1500, y: 1720, icon: '♣', blurb: 'Starfruit rows and shade for couriers.' },
  { id: 'observatory', name: 'Star Observatory', x: 2780, y: 620, icon: '★', blurb: 'Charts of tides, winds and bright routes.' },
  { id: 'volcano', name: 'Ember Volcano', x: 3120, y: 1080, icon: '▲', blurb: 'Warm updrafts; mind the lava path.' },
  { id: 'ruins', name: 'Sunken Ruins', x: 2380, y: 1420, icon: '≋', blurb: 'Old arches in the strait. Sail through for pearls.' },
  { id: 'harbor', name: 'Turtle Harbor', x: 2320, y: 2120, icon: '⚓', blurb: 'Docks, turtles and the south ferry bell.' },
  { id: 'shrine', name: 'Sky Shrine', x: 2920, y: 1960, icon: '◆', blurb: 'Prayer bells above Shrine Isle.' },
];
// Nine deliveries teach foot -> scooter -> boat -> bridge -> finale.
// parSeconds rewards choosing the right vehicle and route, not grinding.
export const QUESTS = [
  { from: 'market', to: 'village', parcel: 'a crate of lantern oil', reward: 40, parSeconds: 10, routeHint: 'Scooter south-west on the village road.' },
  { from: 'village', to: 'windmill', parcel: 'a sack of festival flour', reward: 50, parSeconds: 16, routeHint: 'North road past the market, or cut across the meadow.' },
  { from: 'windmill', to: 'lighthouse', parcel: 'a bundle of signal flags', reward: 70, parSeconds: 20, routeHint: 'Ride to the north shore, then sail or swim to Gull Islet.' },
  { from: 'lighthouse', to: 'orchard', parcel: 'a jar of lighthouse honey', reward: 65, parSeconds: 26, routeHint: 'Sail home, then ride the orchard lane.' },
  { from: 'orchard', to: 'observatory', parcel: 'a basket of starfruit', reward: 85, parSeconds: 20, routeHint: 'Ember Bridge is fastest; the strait current is richer.' },
  { from: 'observatory', to: 'volcano', parcel: 'a brass tide chart', reward: 70, parSeconds: 11, routeHint: 'East ridge road; boost pads line the climb.' },
  { from: 'volcano', to: 'harbor', parcel: 'a string of prayer bells', reward: 90, parSeconds: 20, routeHint: 'Shrine Bridge south, or sail past the Sunken Ruins.' },
  { from: 'harbor', to: 'shrine', parcel: 'a basket of harbor plums', reward: 75, parSeconds: 13, routeHint: 'East dock road to the shrine steps.' },
  { from: 'shrine', to: 'village', parcel: 'the festival sun kite', reward: 140, parSeconds: 30, routeHint: 'The grand crossing: bridge, bridge, home road. Beat par!' },
];
export const ROADS = [
  [[820, 1480], [1020, 1300], [1220, 1140], [1450, 1040], [1750, 1055], [2045, 1070], [2380, 920], [2780, 620]],
  [[1220, 1140], [1400, 920], [1620, 760]],
  [[1220, 1140], [1360, 1450], [1500, 1720]],
  [[820, 1480], [1150, 1620], [1500, 1720]],
  [[2380, 920], [2820, 980], [3120, 1080]],
  [[2660, 1530], [2700, 1800], [2920, 1960]],
  [[2700, 1800], [2480, 1980], [2320, 2120]],
  [[820, 1480], [760, 1180], [820, 900], [980, 760], [1620, 760]],
];
// Sea currents push a boat: a route choice with a real speed payoff.
export const CURRENTS = [
  { x: 2050, y: 1420, r: 330, angle: 0.55, strength: 150, name: 'Strait Current' },
  { x: 1020, y: 350, r: 300, angle: -2.55, strength: 130, name: 'Gull Current' },
  { x: 3050, y: 1650, r: 320, angle: 2.35, strength: 140, name: 'Shrine Current' },
];
// Golden boost pads on roads reward the racing line on a scooter.
export const BOOST_PADS = [
  { x: 1020, y: 1300, angle: -0.7 }, { x: 1750, y: 1055, angle: 0 },
  { x: 2380, y: 920, angle: -0.55 }, { x: 2820, y: 980, angle: 0.25 },
  { x: 2700, y: 1800, angle: 1.35 }, { x: 1360, y: 1450, angle: 1.15 },
];
export const SPEEDS = { walk: 175, sprint: 270, scooter: 425, boat: 335, swim: 95 };
export const UPGRADES = [
  { id: 'turbo', key: '1', name: 'Turbo Scooter', cost: 120, blurb: '+18% scooter speed, longer boost' },
  { id: 'sail', key: '2', name: 'Swift Sail', cost: 120, blurb: '+18% boat speed, currents push harder' },
  { id: 'satchel', key: '3', name: 'Courier Satchel', cost: 90, blurb: 'Combo window +12s, par bonus +50%' },
];
export function landmarkById(id) { return LANDMARKS.find((l) => l.id === id); }
export function questTarget(quest) { return landmarkById(quest.to); }
