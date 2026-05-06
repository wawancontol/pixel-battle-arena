// Tiny seedable PRNG for deterministic-ish "on-chain" generation.
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashStr(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function pick<T>(rand: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

export function randInt(rand: () => number, min: number, max: number) {
  return Math.floor(rand() * (max - min + 1)) + min;
}

export function fakeTxHash(seed?: string): string {
  const r = mulberry32(hashStr((seed ?? "") + Date.now() + Math.random()));
  let s = "0x";
  const hex = "0123456789abcdef";
  for (let i = 0; i < 64; i++) s += hex[Math.floor(r() * 16)];
  return s;
}

export function fakeAddress(): string {
  const r = mulberry32(hashStr(String(Math.random()) + Date.now()));
  let s = "0x";
  const hex = "0123456789abcdef";
  for (let i = 0; i < 40; i++) s += hex[Math.floor(r() * 16)];
  return s;
}
