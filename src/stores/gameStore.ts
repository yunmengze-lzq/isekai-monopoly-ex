import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { GameState, Player, Tile } from '@/types/game'
import { CHARS } from '@/data/characters'
import { buildMap } from '@/data/maps'
import { rnd } from '@/utils/math'

export const useGameStore = defineStore('game', () => {
  const state = ref<GameState>({
    players: [], map: buildMap('arcane_table'),
    round: 1, season: 1, turn: 0,
    phase: 'idle', useAI: false, apocalypse: false,
    bankruptLine: -20000, startBonus: 2000, theme: 'arcane_table',
  })

  const currentPlayer = computed(() => state.value.players[state.value.turn])
  const alivePlayers  = computed(() => state.value.players.filter(p => !p.bankrupt))

  function totalAssets(p: Player): number {
    return p.money + p.props.reduce((s, idx) => {
      const t = state.value.map[idx]
      return s + (t ? t.price * (1 + t.level * 0.65) : 0)
    }, 0)
  }

  function initGame(opts: { humanCharId: string; playerCount: number; startMoney: number; theme: string; humanPlayerCount?: number }) {
    const { humanCharId, playerCount, startMoney, theme } = opts
    const humanPlayerCount = Math.max(1, Math.min(opts.humanPlayerCount ?? 1, playerCount))
    const humanChar = CHARS.find(c => c.id === humanCharId)!
    const aiChars = [...CHARS].filter(c => c.id !== humanCharId)
      .sort(() => Math.random() - 0.5).slice(0, playerCount - 1)
    const allChars = [humanChar, ...aiChars]
    state.value.players = allChars.map((ch, i) => ({
      id: ch.id, name: ch.name, emoji: ch.emoji, color: ch.color, glow: ch.glow,
      money: startMoney, pos: 0, props: [],
      skillCd: 0, jailTurns: 0, hospitalTurns: 0, moonlockTurns: 0,
      bankrupt: false, isHuman: i < humanPlayerCount,
      pv: 0, ninetailsCount: 0, judgmentLeft: 0, blinkCd: 0,
      shieldOn: false, allyIdx: -1,
    }))
    state.value.map = buildMap(theme)
    state.value.theme = theme as GameState['theme']
    state.value.round = 1; state.value.season = 1; state.value.turn = 0
    state.value.phase = 'idle'; state.value.apocalypse = false
  }

  function rollDice(): [number, number] {
    return [rnd(1, 6), rnd(1, 6)]
  }

  function movePlayer(playerIdx: number, steps: number) {
    const p = state.value.players[playerIdx]
    const oldPos = p.pos
    p.pos = (p.pos + steps) % 40
    if (p.pos < oldPos || steps >= 40) p.money += state.value.startBonus
  }

  function buyProperty(playerIdx: number, tileIdx: number) {
    const p = state.value.players[playerIdx]
    const t = state.value.map[tileIdx]
    if (!t || t.type !== 'prop' || t.owner !== null || p.money < t.price) return false
    p.money -= t.price; t.owner = playerIdx; p.props.push(tileIdx)
    return true
  }

  function upgradeProperty(playerIdx: number, tileIdx: number) {
    const p = state.value.players[playerIdx]
    const t = state.value.map[tileIdx]
    const cost = Math.round(t.price * 0.6)
    if (!t || t.owner !== playerIdx || t.level >= 2 || p.money < cost) return false
    p.money -= cost; t.level++; t.rent = Math.round(t.rent * 1.8)
    return true
  }

  function checkBankrupt(playerIdx: number) {
    const p = state.value.players[playerIdx]
    if (p.bankrupt || p.money >= state.value.bankruptLine) return false
    p.bankrupt = true
    p.props.forEach(idx => { const t = state.value.map[idx]; if (t) { t.owner = null; t.level = 0 } })
    p.props = []
    return true
  }

  function nextTurn() {
    const n = state.value.players.length
    let next = (state.value.turn + 1) % n
    let tries = 0
    while (tries < n) {
      const np = state.value.players[next]
      if (!np.bankrupt && np.jailTurns === 0 && np.hospitalTurns === 0) break
      if (!np.bankrupt) {
        if (np.jailTurns > 0) np.jailTurns--
        if (np.hospitalTurns > 0) np.hospitalTurns--
      }
      next = (next + 1) % n; tries++
    }
    if (next <= state.value.turn && next !== (state.value.turn + 1) % n) {
      state.value.round++
      if (state.value.round % 10 === 0) state.value.season++
      if (state.value.round >= 30) state.value.apocalypse = true
    }
    state.value.turn = next; state.value.phase = 'idle'
  }

  return { state, currentPlayer, alivePlayers, totalAssets, initGame, rollDice, movePlayer, buyProperty, upgradeProperty, checkBankrupt, nextTurn }
})
