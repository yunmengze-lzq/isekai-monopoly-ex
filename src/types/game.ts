// ─── 角色 ───
export interface SkillData {
  name: string
  cd: number
  desc: string
  passive?: boolean
}

export interface CharacterData {
  id: string
  name: string
  title: string
  emoji: string
  color: string
  glow: string
  origin: string
  s1: SkillData
  s2: SkillData & { passive: true }
  imgPrompt: string
  portrait?: string | null
}

// ─── 玩家 ───
export interface Player {
  id: string
  name: string
  emoji: string
  color: string
  glow: string
  money: number
  pos: number
  props: number[]
  skillCd: number
  jailTurns: number
  hospitalTurns: number
  moonlockTurns: number
  bankrupt: boolean
  isHuman: boolean
  // 角色专属状态
  pv?: number
  ninetailsCount?: number
  judgmentLeft?: number
  blinkCd?: number
  shieldOn?: boolean
  allyIdx?: number
  [key: string]: unknown
}

// ─── 地块 ───
export type TileType = 'prop' | 'start' | 'jail' | 'hangar' | 'hospital' | 'chance' | 'fate' | 'event' | 'tax' | 'shop'

export interface Tile {
  idx: number
  type: TileType
  name: string
  icon?: string
  desc?: string
  price: number
  rent: number
  owner: number | null
  level: number
  cursed: boolean
  curseOwner: number
  tierColor?: string
}

// ─── 游戏状态 ───
export type GamePhase = 'idle' | 'rolling' | 'moving' | 'resolving' | 'waiting'

export interface GameState {
  players: Player[]
  map: Tile[]
  round: number
  season: number
  turn: number          // 当前玩家索引
  phase: GamePhase
  useAI: boolean
  apocalypse: boolean
  bankruptLine: number
  startBonus: number
  theme: BoardTheme
}

// ─── 棋盘主题 ───
export type BoardTheme = 'arcane_table' | 'classic' | 'cyber' | 'rpg_forest' | 'rpg_dungeon' | 'rpg_sky' | 'rpg_desert' | 'inkpunk'

export interface BoardThemeConfig {
  id: BoardTheme
  name: string
  desc: string
  emoji: string
  bgClass: string
}

// ─── 事件卡 ───
export interface EventCard {
  icon: string
  title: string
  desc: string
  color: string
  badge: string
  effect: (state: GameState, playerIdx: number) => void
}
