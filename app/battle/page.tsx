"use client";
import { useEffect, useMemo, useState } from "react";
import Topbar from "@/components/Topbar";
import BattleArena from "@/components/BattleArena";
import HeroCard from "@/components/HeroCard";
import { Enemy, Hero, Item, PlayerState } from "@/lib/types";
import { addGold, addItem, awardXp, loadState, logTx, saveState } from "@/lib/storage";
import { generateEnemy, generateItem } from "@/lib/heroes";
import HeroSprite from "@/components/HeroSprite";
import { Swords, Trophy, Skull, Wallet } from "lucide-react";
import Link from "next/link";

const FAUCET_COOLDOWN = 30_000;
const FAUCET_AMOUNT = 25;

export default function BattlePage() {
  const [state, setState] = useState<PlayerState | null>(null);
  const [hero, setHero] = useState<Hero | null>(null);
  const [enemy, setEnemy] = useState<Enemy | null>(null);
  const [tier, setTier] = useState(1);
  const [phase, setPhase] = useState<"select" | "fight" | "result">("select");
  const [result, setResult] = useState<null | { kind: "victory" | "defeat"; xp: number; gold: number; drop?: Item; leveledUp?: boolean }>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const s = loadState();
    setState(s);
    setHero(s?.heroes[0] ?? null);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const faucetCooldown = state?.lastFaucetAt
    ? Math.max(0, FAUCET_COOLDOWN - (now - state.lastFaucetAt))
    : 0;

  function claimFaucet() {
    if (!state || faucetCooldown > 0) return;
    const s = logTx(addGold({ ...state, lastFaucetAt: Date.now() }, FAUCET_AMOUNT), "faucet:claim");
    saveState(s);
    setState(s);
  }

  const potions = useMemo(() => state?.inventory.filter((i) => false) ?? [], [state]);
  // (No potion items in inventory yet — placeholder; "potion" button still functions via items count = 0.)

  function startFight() {
    if (!hero) return;
    setEnemy(generateEnemy(tier));
    setPhase("fight");
  }

  function onEnd(kind: "victory" | "defeat") {
    if (!state || !hero || !enemy) return;
    if (kind === "victory") {
      let s = addGold(state, enemy.rewardGold);
      const { state: s2, leveledUp } = awardXp(s, hero.id, enemy.rewardXp);
      s = s2;
      let drop: Item | undefined;
      if (Math.random() < enemy.dropChance) {
        drop = generateItem("drop-" + Date.now() + tier);
        s = addItem(s, drop);
      }
      s = logTx({ ...s, wins: s.wins + 1 }, "battle:victory", { enemy: enemy.id, tier });
      saveState(s);
      setState(s);
      setHero(s.heroes.find((h) => h.id === hero.id) ?? hero);
      setResult({ kind, xp: enemy.rewardXp, gold: enemy.rewardGold, drop, leveledUp });
    } else {
      const s = logTx({ ...state, losses: state.losses + 1 }, "battle:defeat", { enemy: enemy.id, tier });
      saveState(s);
      setState(s);
      setResult({ kind, xp: 0, gold: 0 });
    }
    setPhase("result");
  }

  if (!state) {
    return (
      <div className="min-h-screen">
        <Topbar state={null} />
        <section className="max-w-xl mx-auto px-4 pt-20 text-center">
          <Wallet size={48} className="mx-auto text-accent2 mb-4" />
          <div className="font-pixel text-lg text-accent crt-glow mb-3">WALLET REQUIRED</div>
          <div className="text-white/70 mb-6">Connect wallet di lobby dulu untuk masuk arena.</div>
          <Link href="/" className="btn-primary inline-flex items-center gap-2">
            <Wallet size={14} /> Go to Lobby
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Topbar state={state} onClaimFaucet={claimFaucet} faucetCooldownMs={faucetCooldown} />

      <div className="max-w-6xl mx-auto px-4 py-8">
        {phase === "select" && (
          <>
            <div className="panel p-5 mb-6">
              <div className="font-pixel text-xl text-accent crt-glow mb-2 flex items-center gap-2">
                <Swords /> CHOOSE YOUR FIGHTER
              </div>
              <div className="text-white/60 text-sm">Pilih hero, lalu pilih tier lawan. Tier lebih tinggi = drop & gold lebih besar.</div>
            </div>

            <h2 className="font-pixel text-sm text-accent2 mb-3">▣ HEROES</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {state.heroes.map((h) => (
                <HeroCard key={h.id} hero={h} selected={h.id === hero?.id} onClick={() => setHero(h)} />
              ))}
            </div>

            <h2 className="font-pixel text-sm text-accent2 mb-3">▣ OPPONENT TIER</h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
              {[1, 2, 3, 4, 5].map((t) => (
                <button
                  key={t}
                  onClick={() => setTier(t)}
                  className={`panel p-4 text-center transition-transform ${tier === t ? "translate-x-[-2px] translate-y-[-2px] shadow-[8px_8px_0_0_#000] border-accent" : ""}`}
                >
                  <div className="font-pixel text-lg text-white">T{t}</div>
                  <div className="text-xs text-white/60 mt-1">{20 + t * 30}g · {30 + t * 25}xp</div>
                </button>
              ))}
            </div>

            <button onClick={startFight} disabled={!hero} className="btn-primary w-full md:w-auto disabled:opacity-40 flex items-center justify-center gap-2">
              <Swords size={14} /> START BATTLE — {hero?.name ?? "—"} vs T{tier}
            </button>
          </>
        )}

        {phase === "fight" && hero && enemy && (
          <BattleArena hero={hero} enemy={enemy} potions={potions} onEnd={(k) => onEnd(k)} />
        )}

        {phase === "result" && result && hero && enemy && (
          <div className="panel p-8 text-center max-w-xl mx-auto">
            <div className={`font-pixel text-2xl crt-glow mb-4 flex items-center justify-center gap-3 ${result.kind === "victory" ? "text-gold" : "text-red-400"}`}>
              {result.kind === "victory" ? <><Trophy /> VICTORY!</> : <><Skull /> DEFEATED</>}
            </div>

            <div className="flex justify-center my-4">
              <HeroSprite klass={hero.klass} palette={hero.palette} scale={6} bobbing />
            </div>

            {result.kind === "victory" ? (
              <div className="space-y-2 text-white/90">
                <div>+{result.xp} XP {result.leveledUp && <span className="text-accent crt-glow font-pixel text-xs">[LEVEL UP!]</span>}</div>
                <div>+{result.gold} Gold</div>
                {result.drop && (
                  <div className={`mt-3 p-3 border-2 border-black bg-rarity-${result.drop.rarity} inline-block`}>
                    <div className="font-pixel text-xs">DROP!</div>
                    <div className={`font-pixel text-xs rarity-${result.drop.rarity} mt-1`}>{result.drop.name}</div>
                    <div className="text-xs text-white/70">{result.drop.slot} · {result.drop.rarity}</div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-white/70">Coba lagi dengan equipment yang lebih bagus!</div>
            )}

            <div className="flex gap-3 justify-center mt-6">
              <button onClick={() => { setPhase("select"); setResult(null); }} className="btn-pixel">Kembali</button>
              <button onClick={() => { setEnemy(generateEnemy(tier)); setPhase("fight"); setResult(null); }} className="btn-primary">Fight Again</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
