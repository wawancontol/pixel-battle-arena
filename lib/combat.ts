import { effectiveStats } from "./heroes";
import { BattleAction, BattleLogLine, Enemy, Hero, Stats } from "./types";

export interface CombatState {
  hero: Hero;
  heroStats: Stats;
  heroHp: number;
  heroMp: number;
  heroDefending: boolean;
  enemy: Enemy;
  enemyHp: number;
  enemyDefending: boolean;
  turn: number;
  whoseTurn: "hero" | "enemy";
  log: BattleLogLine[];
  status: "ongoing" | "victory" | "defeat";
}

export function startBattle(hero: Hero, enemy: Enemy): CombatState {
  const heroStats = effectiveStats(hero);
  const first: "hero" | "enemy" = heroStats.spd >= enemy.stats.spd ? "hero" : "enemy";
  return {
    hero,
    heroStats,
    heroHp: heroStats.hp,
    heroMp: heroStats.mp,
    heroDefending: false,
    enemy,
    enemyHp: enemy.stats.hp,
    enemyDefending: false,
    turn: 1,
    whoseTurn: first,
    log: [
      { text: `⚔️  ${hero.name} vs ${enemy.name}`, tone: "system" },
      { text: `${first === "hero" ? hero.name : enemy.name} bergerak duluan!`, tone: "info" },
    ],
    status: "ongoing",
  };
}

function rollDamage(atk: number, def: number, crit: number, defending: boolean) {
  const variance = 0.85 + Math.random() * 0.3;
  let dmg = Math.max(1, Math.round((atk - def * 0.5) * variance));
  const isCrit = Math.random() < crit;
  if (isCrit) dmg = Math.round(dmg * 1.7);
  if (defending) dmg = Math.round(dmg * 0.5);
  return { dmg, isCrit };
}

export function skillInfo(klass: Hero["klass"]) {
  switch (klass) {
    case "warrior": return { name: "Power Strike", cost: 15, mult: 1.8 };
    case "mage":    return { name: "Arcane Bolt",  cost: 20, mult: 2.1 };
    case "rogue":   return { name: "Backstab",     cost: 12, mult: 1.6, critBoost: 0.5 };
    case "healer":  return { name: "Mend",         cost: 18, heal: 0.35 };
  }
}

export function applyHeroAction(s: CombatState, action: BattleAction, items: { id: string; name: string }[]): CombatState {
  if (s.status !== "ongoing" || s.whoseTurn !== "hero") return s;
  const log = [...s.log];
  let { heroHp, heroMp, enemyHp, heroDefending } = s;
  heroDefending = false;

  if (action.kind === "attack") {
    const { dmg, isCrit } = rollDamage(s.heroStats.atk, s.enemy.stats.def, s.heroStats.crit, s.enemyDefending);
    enemyHp = Math.max(0, enemyHp - dmg);
    log.push({ text: `${s.hero.name} menyerang — ${dmg} dmg${isCrit ? " (CRIT!)" : ""}`, tone: isCrit ? "crit" : "good" });
  } else if (action.kind === "skill") {
    const sk = skillInfo(s.hero.klass);
    if (heroMp < sk.cost) {
      log.push({ text: `MP tidak cukup untuk ${sk.name}!`, tone: "bad" });
      return { ...s, log };
    }
    heroMp -= sk.cost;
    if ("heal" in sk && sk.heal) {
      const heal = Math.round(s.heroStats.hp * sk.heal);
      heroHp = Math.min(s.heroStats.hp, heroHp + heal);
      log.push({ text: `${s.hero.name} memakai ${sk.name} — heal ${heal} HP`, tone: "good" });
    } else {
      const mult = (sk as any).mult ?? 1.5;
      const critBoost = (sk as any).critBoost ?? 0;
      const { dmg, isCrit } = rollDamage(s.heroStats.atk * mult, s.enemy.stats.def, s.heroStats.crit + critBoost, s.enemyDefending);
      enemyHp = Math.max(0, enemyHp - dmg);
      log.push({ text: `${s.hero.name} ⚡ ${sk.name} — ${dmg} dmg${isCrit ? " (CRIT!)" : ""}`, tone: isCrit ? "crit" : "good" });
    }
  } else if (action.kind === "defend") {
    heroDefending = true;
    heroMp = Math.min(s.heroStats.mp, heroMp + 8);
    log.push({ text: `${s.hero.name} bertahan (+8 MP, dmg masuk -50%)`, tone: "info" });
  } else if (action.kind === "item") {
    const item = items.find((i) => i.id === action.itemId);
    if (item) {
      const heal = 40;
      heroHp = Math.min(s.heroStats.hp, heroHp + heal);
      log.push({ text: `${s.hero.name} memakai ${item.name} — +${heal} HP`, tone: "good" });
    }
  }

  let status: CombatState["status"] = "ongoing";
  if (enemyHp <= 0) {
    status = "victory";
    log.push({ text: `🏆 ${s.enemy.name} dikalahkan!`, tone: "system" });
  }
  return {
    ...s,
    heroHp,
    heroMp,
    heroDefending,
    enemyHp,
    log,
    whoseTurn: status === "ongoing" ? "enemy" : s.whoseTurn,
    status,
  };
}

export function applyEnemyAction(s: CombatState): CombatState {
  if (s.status !== "ongoing" || s.whoseTurn !== "enemy") return s;
  const log = [...s.log];
  let { heroHp, enemyHp, enemyDefending } = s;
  enemyDefending = false;

  // Simple AI: 65% attack, 20% skill (if mp), 15% defend
  const r = Math.random();
  if (r < 0.15) {
    enemyDefending = true;
    log.push({ text: `${s.enemy.name} bertahan...`, tone: "info" });
  } else if (r < 0.35 && s.enemy.stats.mp >= 15) {
    const { dmg, isCrit } = rollDamage(s.enemy.stats.atk * 1.6, s.heroStats.def, s.enemy.stats.crit, s.heroDefending);
    heroHp = Math.max(0, heroHp - dmg);
    log.push({ text: `${s.enemy.name} ⚡ skill — ${dmg} dmg${isCrit ? " (CRIT!)" : ""}`, tone: isCrit ? "crit" : "bad" });
  } else {
    const { dmg, isCrit } = rollDamage(s.enemy.stats.atk, s.heroStats.def, s.enemy.stats.crit, s.heroDefending);
    heroHp = Math.max(0, heroHp - dmg);
    log.push({ text: `${s.enemy.name} menyerang — ${dmg} dmg${isCrit ? " (CRIT!)" : ""}`, tone: isCrit ? "crit" : "bad" });
  }

  let status: CombatState["status"] = "ongoing";
  if (heroHp <= 0) {
    status = "defeat";
    log.push({ text: `💀 ${s.hero.name} tumbang...`, tone: "system" });
  }
  return {
    ...s,
    heroHp,
    enemyHp,
    enemyDefending,
    log,
    whoseTurn: status === "ongoing" ? "hero" : s.whoseTurn,
    turn: s.turn + 1,
    status,
  };
}
