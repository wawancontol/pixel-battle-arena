"use client";
import { Coins, Wallet, Copy, Check, LogOut, Repeat, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PlayerState } from "@/lib/types";

interface Props {
  state: PlayerState | null;
  onClaimFaucet?: () => void;
  faucetCooldownMs?: number;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onSwitch?: () => void;
}

export default function Topbar({ state, onClaimFaucet, faucetCooldownMs = 0, onConnect, onDisconnect, onSwitch }: Props) {
  const [copied, setCopied] = useState(false);
  const [flashGold, setFlashGold] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  function copyAddress() {
    if (!state) return;
    navigator.clipboard.writeText(state.address).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  }

  function claim() {
    if (!onClaimFaucet || faucetCooldownMs > 0) return;
    onClaimFaucet();
    setFlashGold(true);
    setTimeout(() => setFlashGold(false), 600);
  }

  const cdSec = Math.ceil(faucetCooldownMs / 1000);

  return (
    <header className="sticky top-0 z-30 backdrop-blur bg-black/40 border-b-2 border-black">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <Link href="/" className="font-pixel text-sm text-accent crt-glow whitespace-nowrap">
          ⚔ PIXEL BATTLE ARENA
        </Link>
        <nav className="flex items-center gap-2">
          <Link href="/" className="btn-pixel">Lobby</Link>
          <Link href="/battle" className="btn-primary">Battle</Link>
        </nav>
        <div className="flex items-center gap-2">
          {state && (
            <button
              onClick={claim}
              disabled={!onClaimFaucet || faucetCooldownMs > 0}
              title={faucetCooldownMs > 0 ? `Faucet cooldown: ${cdSec}s` : "Klik untuk klaim +25 gold"}
              className={`btn-pixel !p-2 !px-3 flex items-center gap-2 text-gold disabled:opacity-50 ${flashGold ? "animate-pulse" : ""}`}
            >
              <Coins size={14} />
              <span>{state.gold}</span>
              {faucetCooldownMs > 0 && <span className="text-white/50 text-[8px]">{cdSec}s</span>}
            </button>
          )}

          {state ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="btn-pixel !p-2 !px-3 flex items-center gap-2 text-accent2"
              >
                <Wallet size={14} />
                <span>{`${state.address.slice(0, 6)}…${state.address.slice(-4)}`}</span>
                <ChevronDown size={12} className={`opacity-60 transition-transform ${menuOpen ? "rotate-180" : ""}`} />
              </button>
            </div>
          ) : (
            <button onClick={onConnect} className="btn-primary flex items-center gap-2">
              <Wallet size={14} /> Connect Wallet
            </button>
          )}
        </div>
      </div>

      {state && menuOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
          <div className="fixed top-16 right-4 panel p-2 min-w-[260px] z-50">
            <div className="px-3 py-2 text-[10px] font-mono text-white/60 break-all border-b border-white/10 mb-1">
              {state.address}
            </div>
            <button
              onClick={() => { copyAddress(); setMenuOpen(false); }}
              className="w-full text-left px-3 py-2 text-sm hover:bg-white/10 flex items-center gap-2"
            >
              {copied ? <Check size={14} className="text-green-300" /> : <Copy size={14} />}
              {copied ? "Copied!" : "Copy address"}
            </button>
            {onSwitch && (
              <button
                onClick={() => { setMenuOpen(false); onSwitch(); }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-white/10 flex items-center gap-2"
              >
                <Repeat size={14} /> Switch wallet
              </button>
            )}
            {onDisconnect && (
              <button
                onClick={() => { setMenuOpen(false); onDisconnect(); }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-white/10 flex items-center gap-2 text-red-300"
              >
                <LogOut size={14} /> Disconnect
              </button>
            )}
          </div>
        </>
      )}
    </header>
  );
}
