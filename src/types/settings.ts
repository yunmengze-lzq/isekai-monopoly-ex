export type AIProvider = 'minimax' | 'claude' | 'openai' | 'disabled'
export type DiceMode = '2d' | '3d'
export type BoardTheme = 'arcane_table' | 'classic' | 'cyber' | 'rpg_forest' | 'rpg_dungeon' | 'rpg_sky' | 'rpg_desert' | 'inkpunk'

export interface BoardThemeConfig {
  id: BoardTheme
  name: string
  desc: string
  emoji: string
  bgClass: string
}

export interface AIProviderConfig {
  key: AIProvider
  name: string
  desc: string
  supportsPortrait: boolean
  supportsNarration: boolean
}

export interface Settings {
  // AI
  aiProvider: AIProvider
  apiKeys: Record<AIProvider, string>
  aiNarration: boolean
  aiPortrait: boolean
  // 视觉
  diceMode: DiceMode
  boardTheme: BoardTheme
  // 性能
  soundEnabled: boolean
  fxEnabled: boolean
  performanceMode: boolean
}
