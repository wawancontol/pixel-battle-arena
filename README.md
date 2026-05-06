# ⚔ Pixel Battle Arena

Turn-based RPG mini bertema NFT/on-chain feel. Bikin pakai **Next.js 14 + TypeScript + Tailwind** dengan pixel art di-render via `<canvas>`.

## Fitur

- **Mint Heroes (NFT-style)** — random class (warrior/mage/rogue/healer), rarity (common→legendary), stats, palette, dan tokenId.
- **Mint Items / Drop loot** — weapon / armor / accessory dengan stat bonus tergantung rarity.
- **Equipment system** — 3 slot per hero, swap-in dari inventory.
- **Turn-based combat** — Attack / Skill (per-class, MP cost) / Defend / Item. Speed menentukan giliran. Crit + variance damage.
- **Enemy tiers (1–5)** — reward gold, XP, dan drop chance scale by tier.
- **Level up + XP curve** — `xp_needed = level * 100`, stats scale 10% per level.
- **Mock on-chain** — semua aksi (mint, equip, victory, dll) dicatat ke `txLog` lokal dengan fake tx hash & wallet address.
- **Pixel art murni canvas** — sprite 16×16 di-render programmatically per class + palette. Tidak ada asset eksternal.
- **CRT vibe** — scanline overlay, neon-glow text, brutalist pixel buttons (Press Start 2P).

## Stack

- Next.js 14 (App Router) · TypeScript
- TailwindCSS
- lucide-react (icons)
- localStorage untuk persistence (mock chain state)

## Cara Jalanin

```bash
cd pixel-battle-arena
npm install
npm run dev
```

Buka http://localhost:3000

## Struktur

```
app/
  layout.tsx           # root layout + scanlines wrapper
  page.tsx             # Lobby: heroes, mint, equipment, tx log
  battle/page.tsx      # Pilih hero+tier → arena → result
  globals.css          # Tailwind + CRT scanlines + buttons
components/
  HeroSprite.tsx       # Canvas pixel sprite (16x16, per class)
  HeroCard.tsx         # NFT-style card dengan stats & rarity gradient
  BattleArena.tsx      # Arena + bars + actions + log
  Bar.tsx              # HP/MP/XP bar
  Topbar.tsx           # Wallet address + gold + nav
lib/
  types.ts             # Hero, Item, Enemy, Stats, etc.
  rng.ts               # Seedable PRNG (mulberry32) + fake tx hash/address
  heroes.ts            # generateHero / generateItem / generateEnemy + effectiveStats
  combat.ts            # startBattle / applyHeroAction / applyEnemyAction (state machine)
  storage.ts           # loadState/saveState/addHero/addItem/equipItem/awardXp/logTx
```

## Catatan

- Belum ada koneksi wallet sungguhan — ini **mock chain** untuk demo gameplay & UX. Address & tx-hash fake, di-derive PRNG.
- Mau bikin beneran on-chain? Tinggal:
  - Ganti `lib/storage.ts` → call ke kontrak (mint hero = `mintHero(seed)`, equip = `equipItem(tokenId, slot, itemId)`).
  - Hero/Item bisa jadi ERC-721 / ERC-1155 dengan stats di-pack ke `tokenURI` atau on-chain mapping.
  - Battle bisa di-resolve off-chain lalu submit hash ke kontrak via signed message.

## Tips Gameplay

- **Rogue** punya crit tertinggi → bagus sama accessory `+crit`.
- **Warrior** tank-y → pasang armor `+hp +def`, gunakan Defend untuk regen MP.
- **Mage** glass cannon → MP gede, Arcane Bolt damage besar tapi rapuh.
- **Healer** sustain → pakai Mend kalau HP < 50%.
- Tier 4–5 bahaya tapi drop legendary lebih sering — bawa hero level 5+.
