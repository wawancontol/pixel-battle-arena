"use client";
import { Hero } from "@/lib/types";
import { effectiveStats } from "@/lib/heroes";
import HeroSprite from "./HeroSprite";
import { Sword, Shield, Zap, Heart, Wind, Sparkles } from "lucide-react";

export default function HeroCard({ hero, selected, onClick }: { hero: Hero; selected?: boolean; onClick?: () => void }) {
  const s = effectiveStats(hero);
  return (
    <button
      onClick={onClick}
      className={`text-left panel bg-rarity-${hero.rarity} p-3 w-full transition-transform ${selected ? "translate-x-[-2px] translate-y-[-2px] shadow-[8px_8px_0_0_#000]" : ""}`}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className={`font-pixel text-[10px] rarity-${hero.rarity} crt-glow`}>
            {hero.rarity.toUpperCase()}
          </div>
          <div className="font-pixel text-[11px] text-white mt-1 leading-tight">{hero.name}</div>
          <div className="text-xs text-white/70 mt-1">
            Lv.{hero.level} • {hero.klass}
          </div>
        </div>
        <div className="bg-black/50 border-2 border-black p-2">
          <HeroSprite klass={hero.klass} palette={hero.palette} scale={3} bobbing={false} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm mt-2 font-pixel text-[10px]">
        <Stat icon={<Heart size={12} className="text-red-400" />} label="HP" v={s.hp} />
        <Stat icon={<Sword size={12} className="text-orange-300" />} label="ATK" v={s.atk} />
        <Stat icon={<Shield size={12} className="text-blue-300" />} label="DEF" v={s.def} />
        <Stat icon={<Wind size={12} className="text-green-300" />} label="SPD" v={s.spd} />
        <Stat icon={<Zap size={12} className="text-cyan-300" />} label="MP" v={s.mp} />
        <Stat icon={<Sparkles size={12} className="text-yellow-300" />} label="CRIT" v={`${Math.round(s.crit * 100)}%`} />
      </div>

      <div className="mt-3 text-[10px] text-white/40 font-mono break-all border-t border-white/10 pt-2">
        #{hero.id}
      </div>
    </button>
  );
}

function Stat({ icon, label, v }: { icon: React.ReactNode; label: string; v: number | string }) {
  return (
    <div className="flex items-center gap-1.5">
      {icon}
      <span className="text-white/60">{label}</span>
      <span className="text-white ml-auto">{v}</span>
    </div>
  );
}
