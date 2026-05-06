"use client";
import { Hero, Item, PlayerState } from "./types";
import { fakeAddress, fakeTxHash } from "./rng";
import { generateHero } from "./heroes";

const KEY = "pba.player.v1";

function freshState(): PlayerState {
  const addr = fakeAddress();
  const starter = generateHero("starter-" + addr);
  return {
    address: addr,
    gold: 100,
    heroes: [starter],
    inventory: [],
    txLog: [
      { hash: fakeTxHash(addr), type: "wallet:create", at: Date.now() },
      { hash: starter.txHash, type: "hero:mint", at: starter.mintedAt, meta: { id: starter.id } },
    ],
    wins: 0,
    losses: 0,
  };
}

export function loadState(): PlayerState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PlayerState;
  } catch {
    return null;
  }
}

export function connectNewWallet(): PlayerState {
  const s = freshState();
  saveState(s);
  return s;
}

export function importWallet(address: string): PlayerState {
  // Mock import: derive a deterministic wallet from given address (or use it directly if it looks like one).
  const addr = /^0x[a-fA-F0-9]{40}$/.test(address.trim())
    ? address.trim().toLowerCase()
    : fakeAddress();
  const starter = generateHero("starter-" + addr);
  const s: PlayerState = {
    address: addr,
    gold: 100,
    heroes: [starter],
    inventory: [],
    txLog: [
      { hash: fakeTxHash(addr), type: "wallet:import", at: Date.now() },
      { hash: starter.txHash, type: "hero:mint", at: starter.mintedAt, meta: { id: starter.id } },
    ],
    wins: 0,
    losses: 0,
  };
  saveState(s);
  return s;
}

export function disconnectWallet() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
}

export function saveState(s: PlayerState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function resetState(): PlayerState {
  const s = freshState();
  saveState(s);
  return s;
}

export function logTx(s: PlayerState, type: string, meta?: any): PlayerState {
  return {
    ...s,
    txLog: [{ hash: fakeTxHash(type + Date.now()), type, at: Date.now(), meta }, ...s.txLog].slice(0, 50),
  };
}

export function addHero(s: PlayerState, h: Hero): PlayerState {
  return logTx({ ...s, heroes: [...s.heroes, h] }, "hero:mint", { id: h.id, rarity: h.rarity });
}

export function addItem(s: PlayerState, it: Item): PlayerState {
  return logTx({ ...s, inventory: [...s.inventory, it] }, "item:drop", { id: it.id, slot: it.slot, rarity: it.rarity });
}

export function equipItem(s: PlayerState, heroId: string, item: Item): PlayerState {
  const heroes = s.heroes.map((h) => {
    if (h.id !== heroId) return h;
    const prev = h.equipped[item.slot];
    return { ...h, equipped: { ...h.equipped, [item.slot]: item } };
  });
  // Move replaced item back to inventory; remove equipped one from inventory
  const target = s.heroes.find((h) => h.id === heroId);
  const prev = target?.equipped[item.slot];
  let inv = s.inventory.filter((i) => i.id !== item.id);
  if (prev) inv = [...inv, prev];
  return logTx({ ...s, heroes, inventory: inv }, "item:equip", { hero: heroId, item: item.id });
}

export function unequipItem(s: PlayerState, heroId: string, slot: Item["slot"]): PlayerState {
  const target = s.heroes.find((h) => h.id === heroId);
  const it = target?.equipped[slot];
  if (!it) return s;
  const heroes = s.heroes.map((h) => {
    if (h.id !== heroId) return h;
    const eq = { ...h.equipped };
    delete eq[slot];
    return { ...h, equipped: eq };
  });
  return logTx({ ...s, heroes, inventory: [...s.inventory, it] }, "item:unequip", { hero: heroId, slot });
}

export function spendGold(s: PlayerState, amount: number): PlayerState {
  return { ...s, gold: Math.max(0, s.gold - amount) };
}

export function addGold(s: PlayerState, amount: number): PlayerState {
  return { ...s, gold: s.gold + amount };
}

export function awardXp(s: PlayerState, heroId: string, xp: number): { state: PlayerState; leveledUp: boolean } {
  let leveledUp = false;
  const heroes = s.heroes.map((h) => {
    if (h.id !== heroId) return h;
    let total = h.xp + xp;
    let level = h.level;
    while (total >= level * 100) {
      total -= level * 100;
      level += 1;
      leveledUp = true;
    }
    return { ...h, xp: total, level };
  });
  return { state: { ...s, heroes }, leveledUp };
}
