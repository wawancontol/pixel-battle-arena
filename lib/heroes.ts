import { Enemy, Hero, Item, Klass, Rarity, Slot, Stats } from "./types";
import { fakeTxHash, hashStr, mulberry32, pick, randInt } from "./rng";

const NAMES_FIRST = ["Ryu", "Aria", "Kai", "Luna", "Zane", "Mira", "Orin", "Nyx", "Eko", "Vera", "Jin", "Sora", "Bran", "Faye", "Hex", "Iris"];
const NAMES_LAST = ["the Bold", "Shadowheart", "Stormcaller", "Ironfist", "Nightblade", "Lightbringer", "Voidborn", "Emberkin", "Dawnseeker", "Wraith"];

const RARITY_TABLE: { r: Rarity; w: number; mult: number }[] = [
  { r: "common", w: 60, mult: 1.0 },
  { r: "rare", w: 28, mult: 1.18 },
  { r: "epic", w: 10, mult: 1.4 },
  { r: "legendary", w: 2, mult: 1.7 },
];

const KLASS_TABLE: Record<Klass, Stats> = {
  warrior: { hp: 120, atk: 18, def: 12, spd: 8, mp: 20, crit: 0.08 },
  mage:    { hp: 80,  atk: 22, def: 6,  spd: 9, mp: 60, crit: 0.12 },
  rogue:   { hp: 90,  atk: 20, def: 7,  spd: 14, mp: 30, crit: 0.22 },
  healer:  { hp: 100, atk: 12, def: 9,  spd: 10, mp: 55, crit: 0.06 },
};

const PALETTES = [
  { skin: "#f3c9a4", hair: "#3a2a1a", cloth: "#7a1f1f", accent: "#ffd23f" },
  { skin: "#e9b48a", hair: "#1a1a2a", cloth: "#1f3f7a", accent: "#00e5ff" },
  { skin: "#d49972", hair: "#5a1a3a", cloth: "#3a1f7a", accent: "#ff2bd6" },
  { skin: "#f0d2b1", hair: "#c0a020", cloth: "#1f5a2a", accent: "#7fff7f" },
  { skin: "#c98c5a", hair: "#101018", cloth: "#4a1f1f", accent: "#ff6020" },
];

function rollRarity(rand: () => number): Rarity {
  const total = RARITY_TABLE.reduce((s, r) => s + r.w, 0);
  let v = rand() * total;
  for (const r of RARITY_TABLE) {
    if ((v -= r.w) <= 0) return r.r;
  }
  return "common";
}

function rarityMult(r: Rarity) {
  return RARITY_TABLE.find((x) => x.r === r)!.mult;
}

export function generateHero(seed?: string): Hero {
  const s = seed ?? String(Math.random()) + Date.now();
  const rand = mulberry32(hashStr(s));
  const klass = pick(rand, ["warrior", "mage", "rogue", "healer"] as const);
  const rarity = rollRarity(rand);
  const mult = rarityMult(rarity);
  const base: Stats = {
    hp: Math.round(KLASS_TABLE[klass].hp * mult * (0.95 + rand() * 0.15)),
    atk: Math.round(KLASS_TABLE[klass].atk * mult * (0.95 + rand() * 0.15)),
    def: Math.round(KLASS_TABLE[klass].def * mult * (0.95 + rand() * 0.15)),
    spd: Math.round(KLASS_TABLE[klass].spd * (0.95 + rand() * 0.2)),
    mp: Math.round(KLASS_TABLE[klass].mp * mult),
    crit: Math.min(0.5, KLASS_TABLE[klass].crit + (rarity === "legendary" ? 0.06 : rarity === "epic" ? 0.03 : 0)),
  };
  const palette = PALETTES[Math.floor(rand() * PALETTES.length)];
  const id = "0x" + Math.floor(rand() * 0xffffffff).toString(16).padStart(8, "0");
  return {
    id,
    name: `${pick(rand, NAMES_FIRST)} ${pick(rand, NAMES_LAST)}`,
    klass,
    rarity,
    level: 1,
    xp: 0,
    base,
    equipped: {},
    mintedAt: Date.now(),
    txHash: fakeTxHash(s),
    palette,
  };
}

const ITEM_NAMES: Record<Slot, string[]> = {
  weapon: ["Rusty Blade", "Frost Edge", "Ember Staff", "Shadow Dagger", "Thunder Maul", "Voidpiercer", "Sunfang"],
  armor: ["Leather Vest", "Iron Cuirass", "Mage Robe", "Dragonscale", "Wraith Cloak", "Aegis Plate"],
  accessory: ["Lucky Charm", "Mana Ring", "Crit Pendant", "Bloodstone", "Chrono Amulet", "Eye of the Void"],
};

export function generateItem(seed?: string): Item {
  const s = seed ?? String(Math.random()) + Date.now();
  const rand = mulberry32(hashStr(s));
  const slot = pick(rand, ["weapon", "armor", "accessory"] as const);
  const rarity = rollRarity(rand);
  const m = rarityMult(rarity);
  const bonus: Partial<Stats> = {};
  if (slot === "weapon") {
    bonus.atk = Math.round(4 * m + rand() * 6 * m);
    if (rand() < 0.4) bonus.crit = Math.round((0.04 + rand() * 0.08) * m * 100) / 100;
  } else if (slot === "armor") {
    bonus.def = Math.round(3 * m + rand() * 5 * m);
    bonus.hp = Math.round(10 * m + rand() * 20 * m);
  } else {
    const which = pick(rand, ["spd", "mp", "crit"] as const);
    if (which === "spd") bonus.spd = Math.round(2 * m + rand() * 4 * m);
    if (which === "mp") bonus.mp = Math.round(10 * m + rand() * 20 * m);
    if (which === "crit") bonus.crit = Math.round((0.05 + rand() * 0.1) * m * 100) / 100;
  }
  return {
    id: "0x" + Math.floor(rand() * 0xffffffff).toString(16).padStart(8, "0"),
    name: pick(rand, ITEM_NAMES[slot]),
    slot,
    rarity,
    bonus,
  };
}

export function effectiveStats(h: Hero): Stats {
  const eq = h.equipped;
  const acc = { ...h.base };
  for (const it of [eq.weapon, eq.armor, eq.accessory]) {
    if (!it) continue;
    for (const k of Object.keys(it.bonus) as (keyof Stats)[]) {
      acc[k] = (acc[k] ?? 0) + (it.bonus[k] as number);
    }
  }
  // Level scaling
  const lvlMult = 1 + (h.level - 1) * 0.1;
  acc.hp = Math.round(acc.hp * lvlMult);
  acc.atk = Math.round(acc.atk * lvlMult);
  acc.def = Math.round(acc.def * lvlMult);
  return acc;
}

const ENEMY_NAMES = ["Goblin Scout", "Slime King", "Rune Wraith", "Frost Drake", "Bone Lord", "Void Stalker", "Magma Titan"];

export function generateEnemy(tier: number): Enemy {
  const rand = mulberry32(hashStr("enemy" + tier + Math.random()));
  const klass = pick(rand, ["warrior", "mage", "rogue", "healer"] as const);
  const base = KLASS_TABLE[klass];
  const m = 1 + tier * 0.35;
  const stats: Stats = {
    hp: Math.round(base.hp * m * (0.9 + rand() * 0.2)),
    atk: Math.round(base.atk * m * (0.9 + rand() * 0.2)),
    def: Math.round(base.def * m * (0.9 + rand() * 0.2)),
    spd: Math.round(base.spd * (0.9 + rand() * 0.2)),
    mp: Math.round(base.mp * m),
    crit: base.crit + tier * 0.01,
  };
  return {
    id: "e_" + Math.floor(rand() * 1e9).toString(16),
    name: `T${tier} ${pick(rand, ENEMY_NAMES)}`,
    tier,
    stats,
    palette: PALETTES[Math.floor(rand() * PALETTES.length)],
    klass,
    rewardXp: 30 + tier * 25,
    rewardGold: 20 + tier * 30,
    dropChance: Math.min(0.85, 0.25 + tier * 0.12),
  };
}
