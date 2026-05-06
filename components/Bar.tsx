"use client";
export default function Bar({ value, max, kind, label }: { value: number; max: number; kind: "hp" | "mp" | "xp"; label?: string }) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between font-pixel text-[9px] mb-1 text-white/80">
          <span>{label}</span>
          <span>{value}/{max}</span>
        </div>
      )}
      <div className="w-full h-3 bg-black border-2 border-black overflow-hidden">
        <div className={`${kind}-bar h-full transition-all duration-300`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
