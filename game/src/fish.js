// fish.js — the 12 species of Azure Lake: rarity, size, value, colour, habitat.
export const RARITY = {
  common:    { label: 'COMMON',    color: '#bfe3ff', weight: 100 },
  uncommon:  { label: 'UNCOMMON',  color: '#7be495', weight: 46 },
  rare:      { label: 'RARE',      color: '#5ac8fa', weight: 18 },
  epic:      { label: 'EPIC',      color: '#c792ff', weight: 6 },
  legendary: { label: 'LEGENDARY', color: '#ffd76a', weight: 1.6 },
};

// spot: 0 dock shallows, 1 pine island, 2 deep channel. hours: [from,to] peak activity.
export const SPECIES = [
  { name: 'Sunny Perch',    rarity: 'common',    kg: [0.2, 0.9],  coins: 12,  xp: 8,   body: 0xf2b544, fin: 0xd96c2c, spot: [0,1],   hours: [6,18],  fight: 0.25 },
  { name: 'Silver Minnow',  rarity: 'common',    kg: [0.1, 0.5],  coins: 8,   xp: 6,   body: 0xc9d6dd, fin: 0x8fb6c4, spot: [0,1,2], hours: [5,20],  fight: 0.18 },
  { name: 'Bluegill',       rarity: 'common',    kg: [0.3, 1.1],  coins: 16,  xp: 10,  body: 0x4a7fb5, fin: 0x2c4f7c, spot: [0,1],   hours: [6,19],  fight: 0.3 },
  { name: 'Mud Catfish',    rarity: 'uncommon',  kg: [1.2, 4.5],  coins: 45,  xp: 22,  body: 0x5b5a4e, fin: 0x3a392f, spot: [0,2],   hours: [17,23], fight: 0.55 },
  { name: 'Rainbow Trout',  rarity: 'uncommon',  kg: [0.6, 2.6],  coins: 60,  xp: 30,  body: 0x7fb069, fin: 0xe76f8a, spot: [1,2],   hours: [5,11],  fight: 0.6 },
  { name: 'Golden Carp',    rarity: 'uncommon',  kg: [0.8, 3.2],  coins: 55,  xp: 28,  body: 0xe8a13a, fin: 0xb96a1e, spot: [0,1],   hours: [7,17],  fight: 0.5 },
  { name: 'Northern Pike',  rarity: 'rare',      kg: [1.5, 6.0],  coins: 130, xp: 55,  body: 0x4e7a3a, fin: 0x2f4d22, spot: [1,2],   hours: [6,10],  fight: 0.8 },
  { name: 'Crystal Bass',   rarity: 'rare',      kg: [1.0, 4.2],  coins: 150, xp: 65,  body: 0x3a9bc2, fin: 0x1d5f7a, spot: [2],     hours: [8,16],  fight: 0.85 },
  { name: 'Ember Salmon',   rarity: 'rare',      kg: [1.8, 5.5],  coins: 175, xp: 75,  body: 0xd95f43, fin: 0x8c3524, spot: [1,2],   hours: [16,21], fight: 0.9 },
  { name: 'Moonlight Eel',  rarity: 'epic',      kg: [1.4, 4.8],  coins: 340, xp: 130, body: 0x6a5acd, fin: 0x3d348b, spot: [2],     hours: [19,23], fight: 1.05 },
  { name: 'Azure Sturgeon', rarity: 'epic',      kg: [4.0, 11.0], coins: 480, xp: 180, body: 0x2e6f8e, fin: 0x17455c, spot: [2],     hours: [5,9],   fight: 1.2 },
  { name: 'Golden Koi',     rarity: 'legendary', kg: [2.5, 7.0],  coins: 1200,xp: 400, body: 0xffc93c, fin: 0xff8c1a, spot: [1],     hours: [17,20], fight: 1.35 },
];

export const SPOTS = [
  { name: 'Wooden Dock',   desc: 'Shallows by the dock — perch, bluegill, carp.' },
  { name: 'Pine Island',   desc: 'Reeds and shade — trout, pike, and a legend at dusk.' },
  { name: 'Deep Channel',  desc: 'Cold deep water — bass, eel, sturgeon.' },
];

// Pick a species for a cast: spot + hour + depth (0..1) + bait tier shape the odds.
export function rollSpecies(spot, hour, depth, baitTier, rng = Math.random) {
  let total = 0;
  const pool = SPECIES.map((s) => {
    let w = RARITY[s.rarity].weight;
    if (!s.spot.includes(spot)) w *= 0.12;
    const inHours = hour >= s.hours[0] && hour <= s.hours[1];
    w *= inHours ? 2.2 : 0.35;
    const deepLove = s.spot.includes(2) && !s.spot.includes(0);
    w *= deepLove ? 0.35 + depth * 1.6 : 1.15 - depth * 0.45;
    if (s.rarity === 'epic' || s.rarity === 'legendary') w *= 0.5 + baitTier * 0.55;
    if (s.rarity === 'common') w *= 1.25 - baitTier * 0.18;
    total += w;
    return { s, w };
  });
  let r = rng() * total;
  for (const p of pool) { r -= p.w; if (r <= 0) return p.s; }
  return pool[0].s;
}

export function rollCatch(species, rng = Math.random) {
  const t = Math.pow(rng(), 1.6); // big ones are rare
  const kg = species.kg[0] + t * (species.kg[1] - species.kg[0]);
  const cm = Math.round(18 + Math.cbrt(kg) * 26 + rng() * 4);
  const coins = Math.round(species.coins * (0.6 + kg / species.kg[1]));
  return { species, kg: Math.round(kg * 10) / 10, cm, coins, xp: species.xp };
}
