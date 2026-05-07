<div align="center">

# ⚔️ Pixel Battle Arena

### Turn-Based Pixel RPG with NFT-Style Heroes & On-Chain Feel

A retro-styled, turn-based RPG built with **Next.js 14 + TypeScript + TailwindCSS** featuring pixel art rendered entirely via `<canvas>`, NFT-style hero minting, equipment system, and mock blockchain transactions.

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com)
[![React](https://img.shields.io/badge/React-18-61dafb?style=for-the-badge&logo=react)](https://react.dev)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

---

[🎮 Play Now](#-quick-start) · [📖 Documentation](#-game-mechanics) · [🏗️ Architecture](#️-architecture) · [🤝 Contributing](#-contributing)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Screenshots](#-screenshots)
- [Tech Stack](#-tech-stack)
- [Architecture](#️-architecture)
- [Game Mechanics](#-game-mechanics)
  - [Hero Classes](#hero-classes)
  - [Rarity System](#rarity-system)
  - [Equipment System](#equipment-system)
  - [Combat System](#combat-system)
  - [Enemy Tiers](#enemy-tiers)
  - [Leveling & XP](#leveling--xp)
- [Smart Contract Mock](#-smart-contract-mock)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [Configuration](#-configuration)
- [API Reference](#-api-reference)
- [Gameplay Tips](#-gameplay-tips)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

Pixel Battle Arena is a **browser-based turn-based RPG** that combines retro pixel art aesthetics with modern web technologies. Every visual element — heroes, enemies, items — is rendered programmatically using HTML5 Canvas, requiring **zero external image assets**.

The game features a mock on-chain system where all actions (minting heroes, equipping items, winning battles) are recorded to a local transaction log with fake wallet addresses and transaction hashes, simulating a blockchain experience without actual smart contracts.

### Why Pixel Battle Arena?

- 🎨 **Zero Assets** — All pixel art is generated via code (16×16 sprites per class)
- 🎮 **Full RPG** — Classes, skills, equipment, leveling, loot drops
- ⛓️ **On-Chain Feel** — Mock wallet, tx hashes, mint mechanics
- 📱 **Responsive** — Play on desktop or mobile
- 🚀 **Fast** — No external dependencies, instant load

---

## ✨ Key Features

### Heroes & NFT System
- ✅ Mint heroes with random class, rarity, stats, and unique pixel palette
- ✅ 4 classes: Warrior, Mage, Rogue, Healer
- ✅ 4 rarity tiers: Common → Rare → Epic → Legendary
- ✅ Each hero has a unique `tokenId` (mock hex address)
- ✅ Deterministic generation via seedable PRNG

### Items & Equipment
- ✅ 3 item types: Weapon, Armor, Accessories
- ✅ 6 item slots per type with unique names
- ✅ Stat bonuses scale with rarity
- ✅ 3 equipment slots per hero (weapon/armor/accessory)
- ✅ Swap items freely between heroes

### Combat
- ✅ Turn-based combat with speed-based initiative
- ✅ 4 actions: Attack, Skill, Defend, Use Item
- ✅ Per-class skills with MP cost
- ✅ Critical hit system with variance
- ✅ Defend mechanic (50% damage reduction + MP regen)
- ✅ Enemy AI (65% attack, 20% skill, 15% defend)

### Progression
- ✅ XP system with level-up rewards
- ✅ Stats scale 10% per level
- ✅ 5 enemy tiers with scaling difficulty
- ✅ Loot drops with rarity-based chances
- ✅ Gold economy for future shop system

### Mock Blockchain
- ✅ Fake wallet address generation
- ✅ Transaction log with tx hashes
- ✅ All actions recorded (mint, equip, victory, etc.)
- ✅ localStorage persistence

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| Next.js | 14.2 | React framework (App Router) |
| TypeScript | 5.5 | Type safety |
| TailwindCSS | 3.4 | Styling with CRT/retro theme |
| React | 18.3 | UI library |
| Lucide React | 0.453 | Icons |
| HTML5 Canvas | — | Pixel art sprite rendering |
| localStorage | — | State persistence |

### Design System

| Element | Implementation |
|---------|---------------|
| Font | Press Start 2P (Google Fonts) |
| Theme | CRT scanline overlay, neon glow |
| Colors | Dark background, neon accents |
| Buttons | Brutalist pixel-style |
| Animations | CSS + Canvas |

---

## 🏗️ Architecture

```
pixel-battle-arena/
├── app/                              # Next.js App Router
│   ├── layout.tsx                    # Root layout + scanlines wrapper + font
│   ├── page.tsx                      # Lobby: heroes, mint, equipment, tx log
│   ├── battle/
│   │   └── page.tsx                  # Battle: hero select → tier → arena → result
│   └── globals.css                   # Tailwind + CRT scanlines + pixel buttons
│
├── components/                       # React UI Components
│   ├── HeroSprite.tsx                # Canvas pixel sprite (16×16, per class + palette)
│   ├── HeroCard.tsx                  # NFT-style card with stats & rarity gradient
│   ├── BattleArena.tsx               # Arena UI: HP/MP bars, actions, battle log
│   ├── Bar.tsx                       # Animated HP/MP/XP progress bar
│   ├── Topbar.tsx                    # Wallet address, gold, navigation
│   └── ConnectWalletModal.tsx        # Wallet connect/import dialog
│
├── lib/                              # Core Game Logic
│   ├── types.ts                      # TypeScript types (Hero, Item, Enemy, etc.)
│   ├── rng.ts                        # Seedable PRNG (mulberry32) + fake tx/address
│   ├── heroes.ts                     # Hero/Item/Enemy generation + stat calculation
│   ├── combat.ts                     # Battle state machine (startBattle, applyAction)
│   └── storage.ts                    # localStorage persistence + state management
│
└── Configuration Files
    ├── package.json                  # Dependencies & scripts
    ├── tailwind.config.ts            # Custom theme (pixel fonts, neon colors)
    ├── tsconfig.json                 # TypeScript strict config
    ├── next.config.mjs               # Next.js config
    └── postcss.config.mjs            # PostCSS + Tailwind
```

### Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                      User Interface                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │   Topbar      │  │  HeroCard    │  │  BattleArena     │  │
│  │  (wallet/gold)│  │  (NFT card)  │  │  (combat UI)     │  │
│  └──────┬───────┘  └──────┬───────┘  └────────┬─────────┘  │
│         │                 │                    │             │
│  ┌──────▼─────────────────▼────────────────────▼─────────┐  │
│  │                  React State (useState)                │  │
│  └──────────────────────┬────────────────────────────────┘  │
│                         │                                    │
│  ┌──────────────────────▼────────────────────────────────┐  │
│  │                    lib/ (Game Logic)                   │  │
│  │  ┌─────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐│  │
│  │  │ heroes  │  │ combat   │  │ rng      │  │storage ││  │
│  │  │generate │  │ state    │  │ PRNG     │  │persist ││  │
│  │  └─────────┘  └──────────┘  └──────────┘  └────────┘│  │
│  └───────────────────────────────────────────────────────┘  │
│                         │                                    │
│  ┌──────────────────────▼────────────────────────────────┐  │
│  │              localStorage (pba.player.v1)             │  │
│  │  PlayerState: address, gold, heroes[], inventory[]    │  │
│  │  txLog: [{hash, type, at, meta}]                      │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎮 Game Mechanics

### Hero Classes

Each class has unique base stats and a special skill:

| Class | HP | ATK | DEF | SPD | MP | Crit | Skill | Skill Cost |
|-------|-----|-----|-----|-----|-----|------|-------|------------|
| ⚔️ **Warrior** | 120 | 18 | 12 | 8 | 20 | 8% | Power Strike (1.8× dmg) | 15 MP |
| 🔮 **Mage** | 80 | 22 | 6 | 9 | 60 | 12% | Arcane Bolt (2.1× dmg) | 20 MP |
| 🗡️ **Rogue** | 90 | 20 | 7 | 14 | 30 | 22% | Backstab (1.6× + 50% crit) | 12 MP |
| 💚 **Healer** | 100 | 12 | 9 | 10 | 55 | 6% | Mend (35% HP heal) | 18 MP |

### Rarity System

Heroes and items roll rarity with weighted probability:

| Rarity | Weight | Stat Multiplier | Special |
|--------|--------|-----------------|---------|
| 🟢 Common | 60% | 1.0× | Base stats |
| 🔵 Rare | 28% | 1.18× | +18% stats |
| 🟣 Epic | 10% | 1.4× | +40% stats, +3% crit |
| 🟡 Legendary | 2% | 1.7× | +70% stats, +6% crit |

### Equipment System

3 equipment slots per hero, each with different bonuses:

**Weapons:**
- Names: Rusty Blade, Frost Edge, Ember Staff, Shadow Dagger, Thunder Maul, Voidpiercer, Sunfang
- Bonus: ATK + optional Crit
- Example: Legendary Frost Edge → +15 ATK, +0.12 Crit

**Armor:**
- Names: Leather Vest, Iron Cuirass, Mage Robe, Dragonscale, Wraith Cloak, Aegis Plate
- Bonus: DEF + HP
- Example: Epic Dragonscale → +12 DEF, +45 HP

**Accessories:**
- Names: Lucky Charm, Mana Ring, Crit Pendant, Bloodstone, Chrono Amulet, Eye of the Void
- Bonus: SPD or MP or Crit (random type)
- Example: Rare Crit Pendant → +0.08 Crit

### Combat System

**Turn Order:** Higher speed goes first. Ties favor the hero.

**Actions:**
1. **Attack** — Basic hit: `(ATK - DEF×0.5) × variance`
2. **Skill** — Class-specific ability (costs MP)
3. **Defend** — 50% damage reduction, +8 MP regen
4. **Use Item** — Consume item from inventory (+40 HP)

**Damage Formula:**
```
base_dmg = max(1, ATK - DEF × 0.5)
variance = random(0.85, 1.15)
final_dmg = base_dmg × variance × (1.7 if crit) × (0.5 if defending)
```

**Critical Hit:** Roll against hero's crit chance. Rogue has highest base crit (22%).

**Enemy AI:**
- 65% chance: Basic attack
- 20% chance: Skill (if MP ≥ 15)
- 15% chance: Defend

### Enemy Tiers

| Tier | Stat Multiplier | XP Reward | Gold Reward | Drop Chance |
|------|----------------|-----------|-------------|-------------|
| T1 | 1.0× | 55 | 50 | 25% |
| T2 | 1.35× | 80 | 80 | 37% |
| T3 | 1.7× | 105 | 110 | 49% |
| T4 | 2.05× | 130 | 140 | 61% |
| T5 | 2.4× | 155 | 170 | 73% |

### Leveling & XP

- **XP to next level:** `level × 100`
  - Level 1→2: 100 XP
  - Level 2→3: 200 XP
  - Level 5→6: 500 XP
- **Stat scaling:** +10% per level (HP, ATK, DEF)
- **XP sources:** Battle victories only

---

## ⛓️ Smart Contract Mock

All game actions are logged to simulate on-chain transactions:

| Action | Tx Type | Data Logged |
|--------|---------|-------------|
| Create Wallet | `wallet:create` | Fake address |
| Import Wallet | `wallet:import` | Provided address |
| Mint Hero | `hero:mint` | Hero ID, rarity |
| Drop Item | `item:drop` | Item ID, slot, rarity |
| Equip Item | `item:equip` | Hero ID, Item ID |
| Unequip Item | `item:unequip` | Hero ID, slot |
| Battle Victory | `battle:victory` | Enemy tier, gold, XP |
| Battle Defeat | `battle:defeat` | Enemy tier |

**Transaction Log Format:**
```typescript
{
  hash: "0x" + 64 hex chars,  // Fake tx hash (PRNG-derived)
  type: "hero:mint",           // Action type
  at: 1715012345678,           // Timestamp
  meta: { id: "0x1a2b3c4d", rarity: "epic" }  // Extra data
}
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js ≥ 18
- npm or yarn
- Modern browser (Chrome, Firefox, Safari, Edge)

### Installation

```bash
# Clone the repository
git clone https://github.com/wawancontol/pixel-battle-arena.git
cd pixel-battle-arena

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm run start
```

### Deploy to Vercel

```bash
npm i -g vercel
vercel --prod
```

---

## 📁 Project Structure

### `app/` — Pages & Layout

| File | Description |
|------|-------------|
| `layout.tsx` | Root layout: Press Start 2P font, scanline overlay, body wrapper |
| `page.tsx` | Main lobby: hero grid, mint buttons, equipment panel, tx log |
| `battle/page.tsx` | Battle flow: hero selection → tier choice → arena → result |
| `globals.css` | Tailwind base + CRT scanlines + pixel button styles |

### `components/` — UI Components

| Component | Props | Description |
|-----------|-------|-------------|
| `HeroSprite` | `klass, palette, size?` | Renders 16×16 pixel sprite on `<canvas>` per class + color palette |
| `HeroCard` | `hero, onClick?, selected?` | NFT-style card with rarity gradient border, stats, equipped items |
| `BattleArena` | `hero, enemy, onEnd` | Full combat UI: HP/MP bars, action buttons, battle log |
| `Bar` | `value, max, color, label` | Animated progress bar for HP/MP/XP |
| `Topbar` | `state, onNavigate` | Top navigation with wallet address, gold balance, nav links |
| `ConnectWalletModal` | `onConnect, onImport` | Modal for creating new or importing existing wallet |

### `lib/` — Game Logic

| File | Exports | Description |
|------|---------|-------------|
| `types.ts` | `Hero, Item, Enemy, Stats, PlayerState, BattleAction, BattleLogLine` | All TypeScript interfaces and types |
| `rng.ts` | `mulberry32, hashStr, pick, randInt, fakeTxHash, fakeAddress` | Seedable PRNG and mock blockchain utilities |
| `heroes.ts` | `generateHero, generateItem, generateEnemy, effectiveStats` | Hero/item/enemy factories with rarity rolls |
| `combat.ts` | `startBattle, applyHeroAction, applyEnemyAction, skillInfo` | Battle state machine |
| `storage.ts` | `loadState, saveState, connectNewWallet, importWallet, disconnectWallet, resetState, logTx, addHero, addItem, equipItem, unequipItem, spendGold, addGold, awardXp` | localStorage persistence + state mutations |

---

## ⚙️ Configuration

### Tailwind Theme (`tailwind.config.ts`)

```typescript
// Custom colors for rarity system
colors: {
  common: '#9ca3af',    // Gray
  rare: '#3b82f6',      // Blue
  epic: '#a855f7',      // Purple
  legendary: '#f59e0b', // Gold
}

// Custom fonts
fontFamily: {
  pixel: ['"Press Start 2P"', 'monospace'],
}
```

### localStorage Key

All game state is stored under `pba.player.v1` in the browser's localStorage.

**State Schema:**
```typescript
interface PlayerState {
  address: string;           // Fake wallet address (0x...)
  gold: number;              // Currency balance
  heroes: Hero[];            // Owned heroes
  inventory: Item[];         // Unequipped items
  txLog: TxLogEntry[];       // Transaction history (max 50)
  wins: number;              // Total battle wins
  losses: number;            // Total battle losses
  lastFaucetAt?: number;     // Last faucet claim timestamp
}
```

---

## 🔌 API Reference

### Hero Generation

```typescript
import { generateHero } from '@/lib/heroes';

// Random hero
const hero = generateHero();

// Deterministic hero (same seed = same hero)
const hero = generateHero('my-seed-123');

// Returns:
{
  id: "0x1a2b3c4d",
  name: "Luna Shadowheart",
  klass: "rogue",
  rarity: "epic",
  level: 1,
  xp: 0,
  base: { hp: 90, atk: 20, def: 7, spd: 14, mp: 30, crit: 0.22 },
  equipped: {},
  mintedAt: 1715012345678,
  txHash: "0xabc123...",
  palette: { skin: "#f3c9a4", hair: "#3a2a1a", cloth: "#7a1f1f", accent: "#ffd23f" }
}
```

### Combat

```typescript
import { startBattle, applyHeroAction, applyEnemyAction } from '@/lib/combat';

// Start battle
let state = startBattle(hero, enemy);

// Hero attacks
state = applyHeroAction(state, { kind: 'attack' }, inventory);

// Enemy turn (auto)
state = applyEnemyAction(state);

// Check result
if (state.status === 'victory') { /* handle win */ }
if (state.status === 'defeat') { /* handle loss */ }
```

### Storage

```typescript
import { loadState, saveState, addHero, equipItem, awardXp } from '@/lib/storage';

// Load game state
let state = loadState();

// Add new hero
state = addHero(state, newHero);

// Equip item
state = equipItem(state, heroId, item);

// Award XP (returns level-up flag)
const { state: updated, leveledUp } = awardXp(state, heroId, 100);

// Save
saveState(updated);
```

---

## 💡 Gameplay Tips

| Tip | Details |
|-----|---------|
| 🗡️ **Rogue + Crit Build** | Rogue has 22% base crit. Stack crit accessories for 40%+ crit chance. |
| 🛡️ **Warrior Tank** | High HP/DEF. Use Defend to regen MP, then Power Strike. |
| 🔮 **Mage Glass Cannon** | Highest ATK (22) but low HP (80). Arcane Bolt hits 2.1× but costs 20 MP. |
| 💚 **Healer Sustain** | Mend heals 35% max HP. Great for long fights. Use when HP < 50%. |
| ⚡ **Speed Matters** | Higher SPD goes first. Rogue (14 SPD) almost always acts first. |
| 🎯 **Tier 4-5 Strategy** | Bring level 5+ heroes. Legendary drops are more common at high tiers. |
| 💰 **Gold Farming** | T3 is best gold/time ratio for mid-level heroes. |
| 🎒 **Inventory Management** | Unequip items before dismissing heroes to keep the gear. |

---

## 🗺️ Roadmap

### Phase 1 — Core (Current)
- [x] Hero minting with rarity system
- [x] Turn-based combat with 4 actions
- [x] Equipment system (3 slots)
- [x] 5 enemy tiers with scaling
- [x] XP/leveling system
- [x] Mock on-chain tx log
- [x] Pixel art canvas rendering
- [x] CRT retro UI theme

### Phase 2 — Enhanced Gameplay
- [ ] Shop system (buy items with gold)
- [ ] Hero dismissal (burn for gold)
- [ ] PvP arena (local 2-player)
- [ ] Boss battles (special enemies)
- [ ] Achievement system
- [ ] Sound effects (Web Audio API)

### Phase 3 — Multiplayer
- [ ] Real wallet connection (wagmi/RainbowKit)
- [ ] On-chain hero minting (ERC-721)
- [ ] On-chain items (ERC-1155)
- [ ] Leaderboard (on-chain scores)
- [ ] Trading system (hero/item marketplace)

### Phase 4 — Polish
- [ ] Animated sprite sheets
- [ ] Background music
- [ ] Tutorial/onboarding flow
- [ ] Mobile-optimized controls
- [ ] PWA support

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript strict mode
- Use conventional commits (`feat:`, `fix:`, `docs:`, etc.)
- Keep components small and focused
- Add JSDoc comments for complex functions
- Test battle logic manually before submitting

### Adding a New Hero Class

1. Add class to `Klass` type in `lib/types.ts`
2. Add base stats to `KLASS_TABLE` in `lib/heroes.ts`
3. Add skill to `skillInfo()` in `lib/combat.ts`
4. Add pixel sprite drawing in `components/HeroSprite.tsx`
5. Add color palette to `PALETTES` in `lib/heroes.ts`

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) — Pixel font by Google Fonts
- [Lucide](https://lucide.dev) — Beautiful icons
- [Next.js](https://nextjs.org) — React framework
- [TailwindCSS](https://tailwindcss.com) — Utility-first CSS

---

<div align="center">

**Built with ❤️ and pixels**

[Report Bug](https://github.com/wawancontol/pixel-battle-arena/issues) · [Request Feature](https://github.com/wawancontol/pixel-battle-arena/issues)

</div>
