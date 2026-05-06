"use client";
import { useEffect, useRef, useState } from "react";
import { CombatState, applyEnemyAction, applyHeroAction, skillInfo, startBattle } from "@/lib/combat";
import { Enemy, Hero, Item } from "@/lib/types";
import HeroSprite from "./HeroSprite";
import Bar from "./Bar";
import { Sword, Shield, Zap, Beaker } from "lucide-react";

interface Props {
  hero: Hero;
  enemy: Enemy;
  potions: Item[];
  onEnd: (result: "victory" | "defeat", finalLog: CombatState["log"]) => void;
}

export default function BattleArena({ hero, enemy, potions, onEnd }: Props) {
  const [state, setState] = useState<CombatState>(() => startBattle(hero, enemy));
  const [shake, setShake] = useState<"hero" | "enemy" | null>(null);
  const [flash, setFlash] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [state.log.length]);

  // Enemy auto-act
  useEffect(() => {
    if (state.status !== "ongoing" || state.whoseTurn !== "enemy") return;
    const t = setTimeout(() => {
      const before = state.heroHp;
      const next = applyEnemyAction(state);
      if (next.heroHp < before) {
        setShake("hero");
        setTimeout(() => setShake(null), 250);
      }
      setState(next);
    }, 750);
    return () => clearTimeout(t);
  }, [state]);

  useEffect(() => {
    if (state.status !== "ongoing") {
      const t = setTimeout(() => onEnd(state.status as any, state.log), 1200);
      return () => clearTimeout(t);
    }
  }, [state.status]);

  const sk = skillInfo(hero.klass);
  const canSkill = state.heroMp >= sk.cost;

  function act(kind: "attack" | "skill" | "defend" | "item", itemId?: string) {
    if (state.whoseTurn !== "hero" || state.status !== "ongoing") return;
    const before = state.enemyHp;
    const next = applyHeroAction(state, { kind, itemId }, potions);
    if (next.enemyHp < before) {
      setShake("enemy");
      setFlash(true);
      setTimeout(() => setShake(null), 250);
      setTimeout(() => setFlash(false), 120);
    }
    setState(next);
  }

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-4">
      <div className="panel p-4">
        <div className="relative h-72 overflow-hidden border-2 border-black bg-gradient-to-b from-[#2a1240] via-[#1a0a30] to-[#0a0612]">
          {/* ground */}
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-[#3a2050] to-[#15082a] border-t-2 border-black" />
          {/* stars */}
          {Array.from({ length: 30 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-[2px] h-[2px] bg-white/70"
              style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 60}%`, opacity: 0.3 + ((i * 17) % 7) / 10 }}
            />
          ))}
          {flash && <div className="absolute inset-0 bg-white/30 pointer-events-none" />}

          {/* hero (left) */}
          <div
            className={`absolute bottom-10 left-10 ${shake === "hero" ? "animate-pulse" : ""}`}
            style={{ transform: shake === "hero" ? "translateX(-6px)" : undefined }}
          >
            <HeroSprite klass={hero.klass} palette={hero.palette} facing="right" scale={6} bobbing />
          </div>

          {/* enemy (right) */}
          <div
            className={`absolute bottom-10 right-10 ${shake === "enemy" ? "animate-pulse" : ""}`}
            style={{ transform: shake === "enemy" ? "translateX(6px)" : undefined }}
          >
            <HeroSprite klass={enemy.klass} palette={enemy.palette} facing="left" scale={6} bobbing />
          </div>

          {/* turn indicator */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 font-pixel text-[10px] bg-black/70 border-2 border-black px-3 py-1 text-accent2">
            TURN {state.turn} • {state.whoseTurn === "hero" ? "YOUR MOVE" : "ENEMY..."}
          </div>
        </div>

        {/* Bars */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <div>
            <div className="font-pixel text-[10px] text-white mb-1">{hero.name} (Lv.{hero.level})</div>
            <Bar value={state.heroHp} max={state.heroStats.hp} kind="hp" label="HP" />
            <div className="mt-2"><Bar value={state.heroMp} max={state.heroStats.mp} kind="mp" label="MP" /></div>
          </div>
          <div>
            <div className="font-pixel text-[10px] text-white mb-1">{enemy.name}</div>
            <Bar value={state.enemyHp} max={enemy.stats.hp} kind="hp" label="HP" />
            <div className="text-[10px] text-white/50 font-pixel mt-2">Tier {enemy.tier}</div>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4">
          <button onClick={() => act("attack")} disabled={state.whoseTurn !== "hero" || state.status !== "ongoing"} className="btn-primary disabled:opacity-40 flex items-center justify-center gap-2">
            <Sword size={14} /> Attack
          </button>
          <button onClick={() => act("skill")} disabled={!canSkill || state.whoseTurn !== "hero" || state.status !== "ongoing"} className="btn-pixel bg-accent2 text-black disabled:opacity-40 flex items-center justify-center gap-2">
            <Zap size={14} /> {sk.name} ({sk.cost})
          </button>
          <button onClick={() => act("defend")} disabled={state.whoseTurn !== "hero" || state.status !== "ongoing"} className="btn-pixel disabled:opacity-40 flex items-center justify-center gap-2">
            <Shield size={14} /> Defend
          </button>
          <button onClick={() => act("item", potions[0]?.id)} disabled={!potions[0] || state.whoseTurn !== "hero" || state.status !== "ongoing"} className="btn-gold disabled:opacity-40 flex items-center justify-center gap-2">
            <Beaker size={14} /> Potion ({potions.length})
          </button>
        </div>
      </div>

      <div className="panel p-4 flex flex-col">
        <div className="font-pixel text-[10px] text-accent crt-glow mb-2">BATTLE LOG</div>
        <div ref={logRef} className="bg-black/50 border-2 border-black p-3 h-80 lg:h-[28rem] overflow-y-auto text-sm space-y-1">
          {state.log.map((l, i) => (
            <div
              key={i}
              className={
                l.tone === "good" ? "text-green-300" :
                l.tone === "bad" ? "text-red-300" :
                l.tone === "crit" ? "text-yellow-300 font-bold" :
                l.tone === "system" ? "text-accent2 crt-glow" :
                "text-white/70"
              }
            >
              {l.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
