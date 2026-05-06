"use client";
import { useEffect, useRef } from "react";
import { Klass } from "@/lib/types";

interface Props {
  klass: Klass;
  palette: { skin: string; hair: string; cloth: string; accent: string };
  facing?: "left" | "right";
  scale?: number;
  bobbing?: boolean;
  size?: number;
}

// 16x16 pixel templates per class. Codes:
// . transparent | s skin | h hair | c cloth | a accent | k black outline | w white
const TEMPLATES: Record<Klass, string[]> = {
  warrior: [
    "................",
    ".....kkkkkk.....",
    "....khhhhhhk....",
    "...khhhhhhhhk...",
    "...khssssshhk...",
    "...khswkswskk...",
    "....ksssssk.....",
    "...kccccccck....",
    "..kcaccccacck...",
    ".kccaccccaccck..",
    ".kccccccccccck..",
    "..kccccaccccck..",
    "...kss.cc.ssk...",
    "...ks...c..sk...",
    "...kk...kk.kk...",
    "................",
  ],
  mage: [
    ".......aa.......",
    "......aaaa......",
    ".....aaaaaa.....",
    "....khhhhhhk....",
    "...khhhhhhhhk...",
    "...khssssshhk...",
    "...khskskssss...",
    "....kssssskk....",
    "...kccccccck....",
    "..kcaaccccaak...",
    ".kcaaccaaccaak..",
    "..kccaaaaaccck..",
    "...kss.aa.ssk...",
    "...ks..aa..sk...",
    "...kk..kk..kk...",
    "................",
  ],
  rogue: [
    "................",
    "....kkkkkkkk....",
    "...khhhhhhhhk...",
    "..khhhhhhhhhhk..",
    "...khssssshhk...",
    "....ksksksskk...",
    "....kssssssk....",
    "...kccaccaack...",
    "..kccacccaack...",
    ".kccacccccacck..",
    ".kccccacccccck..",
    "..kccccaccccck..",
    "...kss.aa.ssk...",
    "...ks..aa..sk...",
    "...kk..kk..kk...",
    "................",
  ],
  healer: [
    "......aaaa......",
    ".....aaaaaa.....",
    "....khhhhhhk....",
    "...khhhhhhhhk...",
    "...khssssshhk...",
    "...khskskssss...",
    "....kssssskk....",
    "...kcccaccck....",
    "..kcccaaaccck...",
    ".kccccaaaccck...",
    ".kccaaaaaaccck..",
    "..kcccaaacccck..",
    "...kss.aa.ssk...",
    "...ks..aa..sk...",
    "...kk..kk..kk...",
    "................",
  ],
};

export default function HeroSprite({ klass, palette, facing = "right", scale = 4, bobbing = false, size = 16 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    c.width = size * scale;
    c.height = size * scale;
    ctx.imageSmoothingEnabled = false;
    let raf = 0;
    let t = 0;
    const tpl = TEMPLATES[klass];
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      const offY = bobbing ? Math.round(Math.sin(t / 18) * 1) * scale : 0;
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const ch = tpl[y][x];
          if (ch === ".") continue;
          let color = "#000";
          if (ch === "s") color = palette.skin;
          else if (ch === "h") color = palette.hair;
          else if (ch === "c") color = palette.cloth;
          else if (ch === "a") color = palette.accent;
          else if (ch === "k") color = "#0a0612";
          else if (ch === "w") color = "#fff";
          const px = facing === "left" ? (15 - x) * scale : x * scale;
          ctx.fillStyle = color;
          ctx.fillRect(px, y * scale + offY, scale, scale);
        }
      }
      // shadow
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath();
      ctx.ellipse(c.width / 2, c.height - scale, scale * 4, scale * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
      if (bobbing) {
        t += 1;
        raf = requestAnimationFrame(draw);
      }
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [klass, palette, facing, scale, bobbing, size]);

  return <canvas ref={ref} className="block" style={{ imageRendering: "pixelated" }} />;
}
