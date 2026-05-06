"use client";
import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import HeroCard from "@/components/HeroCard";
import { PlayerState, Item, Hero } from "@/lib/types";
import { addGold, addHero, addItem, connectNewWallet, disconnectWallet, equipItem, importWallet, loadState, resetState, saveState, spendGold, unequipItem, logTx } from "@/lib/storage";
import { generateHero, generateItem } from "@/lib/heroes";
import { Sparkles, Package, RotateCcw, Plus, Coins, Wallet } from "lucide-react";
import Link from "next/link";
import ConnectWalletModal from "@/components/ConnectWalletModal";

const MINT_HERO_PRICE = 50;
const MINT_ITEM_PRICE = 30;

const FAUCET_COOLDOWN = 30_000;
const FAUCET_AMOUNT = 25;

export default function Home() {
  const [state, setState] = useState<PlayerState | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const [loaded, setLoaded] = useState(false);
  const [walletModal, setWalletModal] = useState(false);

  useEffect(() => {
    const s = loadState();
    setState(s);
    setSelected(s?.heroes[0]?.id ?? null);
    setLoaded(true);
  }, []);

  function handleConnect() {
    const s = connectNewWallet();
    setState(s);
    setSelected(s.heroes[0]?.id ?? null);
    setWalletModal(false);
    flash(`Wallet baru: ${s.address.slice(0, 8)}…`);
  }

  function handleImport(addr: string) {
    const s = importWallet(addr);
    setState(s);
    setSelected(s.heroes[0]?.id ?? null);
    setWalletModal(false);
    flash(`Imported ${addr.slice(0, 8)}…`);
  }

  function handleDisconnect() {
    if (!confirm("Disconnect wallet? Progress disimpan di localStorage tapi address ini akan dilupakan.")) return;
    disconnectWallet();
    setState(null);
    setSelected(null);
    flash("Wallet disconnected");
  }

  function handleSwitch() {
    if (!confirm("Switch wallet? Progress saat ini akan dihapus dari local storage.")) return;
    disconnectWallet();
    setState(null);
    setSelected(null);
    setWalletModal(true);
  }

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
    update(s);
    flash(`+${FAUCET_AMOUNT} gold dari faucet`);
  }

  function update(s: PlayerState) {
    saveState(s);
    setState(s);
  }
  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }

  function mintHero() {
    if (!state) return;
    if (state.gold < MINT_HERO_PRICE) return flash("Gold ga cukup!");
    const h = generateHero();
    update(addHero(spendGold(state, MINT_HERO_PRICE), h));
    flash(`Minted ${h.rarity.toUpperCase()} hero ${h.name}`);
  }
  function mintItem() {
    if (!state) return;
    if (state.gold < MINT_ITEM_PRICE) return flash("Gold ga cukup!");
    const it = generateItem();
    update(addItem(spendGold(state, MINT_ITEM_PRICE), it));
    flash(`Got ${it.rarity.toUpperCase()} ${it.name}`);
  }
  function reset() {
    if (!confirm("Reset semua progress?")) return;
    const s = resetState();
    setState(s);
    setSelected(s.heroes[0]?.id ?? null);
    flash("Wallet reset");
  }
  function equip(item: Item) {
    if (!state || !selected) return;
    update(equipItem(state, selected, item));
  }
  function unequip(slot: Item["slot"]) {
    if (!state || !selected) return;
    update(unequipItem(state, selected, slot));
  }

  if (!loaded) return <div className="min-h-screen flex items-center justify-center font-pixel text-accent">Loading…</div>;

  if (!state) {
    return (
      <div className="min-h-screen">
        <Topbar state={null} onConnect={() => setWalletModal(true)} />
        <section className="max-w-3xl mx-auto px-4 pt-20 text-center">
          <div className="font-pixel text-3xl text-accent crt-glow mb-4">⚔ PIXEL BATTLE ARENA</div>
          <div className="text-white/70 mb-8">
            Connect wallet untuk mulai. Mock-chain — semua data disimpan lokal di browser. <br />
            Bisa generate wallet baru, atau import address yang udah pernah kamu pakai.
          </div>
          <div className="panel p-8 inline-block">
            <Wallet size={48} className="mx-auto text-accent2 mb-4" />
            <button onClick={() => setWalletModal(true)} className="btn-primary text-base flex items-center gap-2 mx-auto">
              <Wallet size={16} /> Connect Wallet
            </button>
          </div>
        </section>
        <ConnectWalletModal
          open={walletModal}
          onClose={() => setWalletModal(false)}
          onCreate={handleConnect}
          onImport={handleImport}
        />
      </div>
    );
  }

  const sel: Hero | undefined = state.heroes.find((h) => h.id === selected) ?? state.heroes[0];

  return (
    <div className="min-h-screen">
      <Topbar
        state={state}
        onClaimFaucet={claimFaucet}
        faucetCooldownMs={faucetCooldown}
        onDisconnect={handleDisconnect}
        onSwitch={handleSwitch}
      />

      {/* Hero banner */}
      <section className="max-w-6xl mx-auto px-4 pt-8 pb-4">
        <div className="panel p-6 relative overflow-hidden">
          <div className="absolute -right-8 -top-8 text-9xl opacity-10 font-pixel select-none">⚔</div>
          <div className="font-pixel text-2xl text-accent crt-glow mb-2">PIXEL BATTLE ARENA</div>
          <div className="text-white/70 max-w-2xl">
            Mint heroes & gear sebagai NFT, susun build, lalu uji kekuatan di arena turn-based. Setiap aksi tercatat dalam tx-log lokal layaknya on-chain.
          </div>
          <div className="flex flex-wrap gap-2 mt-5">
            <button onClick={mintHero} className="btn-primary flex items-center gap-2">
              <Plus size={14} /> Mint Hero <span className="opacity-80">({MINT_HERO_PRICE}g)</span>
            </button>
            <button onClick={mintItem} className="btn-gold flex items-center gap-2">
              <Sparkles size={14} /> Mint Item <span className="opacity-80">({MINT_ITEM_PRICE}g)</span>
            </button>
            <Link href="/battle" className="btn-pixel bg-accent2 text-black flex items-center gap-2">
              ⚔ Enter Arena
            </Link>
            <div className="text-xs text-white/50 self-center">
              💡 Klik koin di topbar untuk faucet (+{FAUCET_AMOUNT}g / 30s)
            </div>
            <button onClick={reset} className="btn-pixel ml-auto flex items-center gap-2 text-red-300">
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>
      </section>

      {/* Heroes grid */}
      <section className="max-w-6xl mx-auto px-4 py-4">
        <h2 className="font-pixel text-sm text-accent2 mb-3 crt-glow">▣ MY HEROES ({state.heroes.length})</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.heroes.map((h) => (
            <HeroCard key={h.id} hero={h} selected={h.id === selected} onClick={() => setSelected(h.id)} />
          ))}
        </div>
      </section>

      {/* Equipment panel */}
      {sel && (
        <section className="max-w-6xl mx-auto px-4 py-4 grid md:grid-cols-2 gap-4">
          <div className="panel p-4">
            <h3 className="font-pixel text-xs text-accent crt-glow mb-3">⚙ EQUIPPED — {sel.name}</h3>
            {(["weapon", "armor", "accessory"] as const).map((slot) => {
              const it = sel.equipped[slot];
              return (
                <div key={slot} className="border-2 border-black bg-black/30 p-3 mb-2 flex items-center gap-3">
                  <div className="font-pixel text-[10px] w-20 text-white/60 uppercase">{slot}</div>
                  <div className="flex-1">
                    {it ? (
                      <div>
                        <div className={`font-pixel text-[11px] rarity-${it.rarity}`}>{it.name}</div>
                        <div className="text-xs text-white/60">
                          {Object.entries(it.bonus).map(([k, v]) => `+${k === "crit" ? `${Math.round((v as number) * 100)}% ${k}` : `${v} ${k}`}`).join(" · ")}
                        </div>
                      </div>
                    ) : (
                      <div className="text-white/40 text-sm italic">— empty slot —</div>
                    )}
                  </div>
                  {it && <button onClick={() => unequip(slot)} className="btn-pixel text-[9px] !p-2">Unequip</button>}
                </div>
              );
            })}
          </div>

          <div className="panel p-4">
            <h3 className="font-pixel text-xs text-accent crt-glow mb-3 flex items-center gap-2">
              <Package size={14} /> INVENTORY ({state.inventory.length})
            </h3>
            {state.inventory.length === 0 ? (
              <div className="text-white/40 text-sm italic">Belum ada item. Mint atau menang battle untuk drop.</div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {state.inventory.map((it) => (
                  <div key={it.id} className="border-2 border-black bg-black/30 p-3 flex items-center gap-3">
                    <div className="flex-1">
                      <div className={`font-pixel text-[10px] rarity-${it.rarity}`}>{it.name}</div>
                      <div className="text-xs text-white/60 uppercase">{it.slot} · {it.rarity}</div>
                      <div className="text-xs text-white/70 mt-1">
                        {Object.entries(it.bonus).map(([k, v]) => `+${k === "crit" ? `${Math.round((v as number) * 100)}% ${k}` : `${v} ${k}`}`).join(" · ")}
                      </div>
                    </div>
                    <button onClick={() => equip(it)} className="btn-primary text-[9px] !p-2">Equip</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Tx log */}
      <section className="max-w-6xl mx-auto px-4 py-6">
        <h2 className="font-pixel text-sm text-accent2 mb-3 crt-glow">▣ TX LOG (W:{state.wins} / L:{state.losses})</h2>
        <div className="panel p-4 max-h-72 overflow-y-auto font-mono text-xs space-y-1">
          {state.txLog.map((t) => (
            <div key={t.hash} className="flex gap-3 border-b border-white/10 py-1">
              <span className="text-accent2 w-32 truncate">{t.type}</span>
              <span className="text-white/40 truncate flex-1">{t.hash}</span>
              <span className="text-white/40">{new Date(t.at).toLocaleTimeString()}</span>
            </div>
          ))}
        </div>
      </section>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 panel px-6 py-3 font-pixel text-[10px] text-accent crt-glow z-50 animate-flicker">
          {toast}
        </div>
      )}

      <footer className="max-w-6xl mx-auto px-4 py-10 text-center text-white/40 text-xs">
        Mock on-chain · localStorage persistence · Pixel art rendered di Canvas
      </footer>
    </div>
  );
}
