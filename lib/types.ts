export type Rarity = "common" | "rare" | "epic" | "legendary";
export type Klass = "warrior" | "mage" | "rogue" | "healer";
export type Slot = "weapon" | "armor" | "accessory";

export interface Stats {
  hp: number;
  atk: number;
  def: number;
  spd: number;
  mp: number;
  crit: number; // 0..1
}

export interface Item {
  id: string;
  name: string;
  slot: Slot;
  rarity: Rarity;
  bonus: Partial<Stats>;
}

export interface Hero {
  id: string;            // "tokenId"
  name: string;
  klass: Klass;
  rarity: Rarity;
  level: number;
  xp: number;
  base: Stats;
  equipped: { weapon?: Item; armor?: Item; accessory?: Item };
  mintedAt: number;
  txHash: string;
  palette: { skin: string; hair: string; cloth: string; accent: string };
}

export interface Enemy {
  id: string;
  name: string;
  tier: number;
  stats: Stats;
  palette: { skin: string; hair: string; cloth: string; accent: string };
  klass: Klass;
  rewardXp: number;
  rewardGold: number;
  dropChance: number;
}

export interface PlayerState {
  address: string;
  gold: number;
  heroes: Hero[];
  inventory: Item[];
  txLog: { hash: string; type: string; at: number; meta?: any }[];
  wins: number;
  losses: number;
  lastFaucetAt?: number;
}

export interface BattleAction {
  kind: "attack" | "skill" | "defend" | "item";
  itemId?: string;
}

export interface BattleLogLine {
  text: string;
  tone: "info" | "good" | "bad" | "crit" | "system";
}
