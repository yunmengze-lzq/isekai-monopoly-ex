<template>
  <div class="gc-board" :class="`theme-${theme}`">
    <div class="board-vignette"></div>
    <div class="board-particles">
      <span v-for="i in 18" :key="i" :style="{ '--i': i }"></span>
    </div>
    <div class="board-grid">
      <BoardTile
        v-for="tile in tiles" :key="tile.idx"
        :tile="tile"
        :players="getPlayersOn(tile.idx)"
        :allPlayers="players"
        :theme="theme"
        :highlighted="highlightedTile === tile.idx"
        :style="getTileStyle(tile.idx)"
        @click="$emit('tile-click', tile)"
      />

      <!-- 中央区域 -->
      <div class="board-center">
        <div class="center-bg">
          <div class="cg1"></div><div class="cg2"></div>
          <div class="kingdom-ring"></div>
          <div class="kingdom-silhouette"></div>
          <div class="crystal"></div>
          <div class="portal-core"></div>
        </div>

        <div class="center-logo">
          <div class="cl-main">大富翁·异世界乱斗</div>
          <div class="cl-en">ISEKAI MONOPOLY BRAWL EX</div>
          <div class="cl-meta">S{{ season }} · R{{ round }}</div>
          <div v-if="apocalypse" class="cl-doom">☢ 末日降临</div>
        </div>

        <!-- 骰子区（仅 showDice=true 时显示，手机模式） -->
        <div class="center-dice" v-if="showDice">
          <div class="dice-pair">
            <div class="single-die" :class="{ rolling: isRolling }" :style="{ '--dc': currentColor }">
              <div class="die-face">
                <span v-for="d in dotMap[d1]" :key="d" class="dot" :class="d"></span>
              </div>
            </div>
            <div class="single-die" :class="{ rolling: isRolling }" :style="{ '--dc': currentColor, animationDelay: '0.05s' }">
              <div class="die-face">
                <span v-for="d in dotMap[d2]" :key="d" class="dot" :class="d"></span>
              </div>
            </div>
          </div>
          <div class="dice-total" v-if="!isRolling && diceTotal > 0">
            <span class="dt-n">{{ diceTotal }}</span>
            <span class="dt-l">点</span>
          </div>
        </div>

        <!-- 移动中角色展示 -->
        <div class="moving-hint" v-if="movingPlayer">
          <CharacterAvatar
            :characterId="movingPlayer.id" :color="movingPlayer.color"
            :glow="movingPlayer.glow" :emoji="movingPlayer.emoji"
            state="walk" :size="44"
          />
          <div class="mh-text" :style="{ color: movingPlayer.color }">前进中…</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Tile, Player } from '@/types/game'
import BoardTile from './BoardTile.vue'
import CharacterAvatar from '@/components/characters/CharacterAvatar.vue'

const props = defineProps<{
  tiles: Tile[]; players: Player[]; theme: string
  season: number; round: number; apocalypse: boolean
  isRolling: boolean; d1: number; d2: number; diceTotal: number
  showDice: boolean; currentColor: string
  movingPlayer: Player | null; highlightedTile: number; trailTiles: number[]
}>()

defineEmits<{ 'tile-click': [tile: Tile] }>()

const dotMap: Record<number, string[]> = {
  1:['c'], 2:['tr','bl'], 3:['tr','c','bl'],
  4:['tl','tr','bl','br'], 5:['tl','tr','c','bl','br'],
  6:['tl','tr','ml','mr','bl','br'],
}

function getTileStyle(idx: number): Record<string, string> {
  if (idx <= 10)      return { gridColumn: `${idx + 1}`, gridRow: '11' }
  else if (idx <= 20) return { gridColumn: '11', gridRow: `${11 - (idx - 10)}` }
  else if (idx <= 30) return { gridColumn: `${11 - (idx - 20)}`, gridRow: '1' }
  else                return { gridColumn: '1', gridRow: `${idx - 30 + 1}` }
}

function getPlayersOn(idx: number): Player[] {
  return props.players.filter(p => !p.bankrupt && p.pos === idx)
}
</script>

<style scoped>
.gc-board {
  width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; position: relative;
  perspective: 1200px;
}
.board-vignette {
  position: absolute; inset: 1.5%;
  border: 1px solid rgba(240,192,64,.14);
  background:
    radial-gradient(ellipse 50% 38% at 50% 47%, rgba(45,120,255,.13), transparent 62%),
    radial-gradient(ellipse 80% 70% at 50% 52%, transparent 52%, rgba(0,0,0,.34) 100%);
  box-shadow: inset 0 0 70px rgba(0,0,0,.45), 0 0 34px rgba(0,245,212,.08);
  pointer-events: none;
}
.board-particles { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.board-particles span {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 3px; height: 3px; border-radius: 50%;
  background: color-mix(in srgb, var(--neon-cyan) 70%, white);
  box-shadow: 0 0 10px var(--neon-cyan);
  opacity: .18;
  animation: boardSpark calc(4s + var(--i) * .18s) ease-in-out infinite;
}
.board-particles span:nth-child(1) { left: 12%; top: 18%; }
.board-particles span:nth-child(2) { left: 24%; top: 72%; }
.board-particles span:nth-child(3) { left: 37%; top: 16%; }
.board-particles span:nth-child(4) { left: 46%; top: 84%; }
.board-particles span:nth-child(5) { left: 58%; top: 13%; }
.board-particles span:nth-child(6) { left: 72%; top: 69%; }
.board-particles span:nth-child(7) { left: 84%; top: 24%; }
.board-particles span:nth-child(8) { left: 18%; top: 42%; }
.board-particles span:nth-child(9) { left: 31%; top: 54%; }
.board-particles span:nth-child(10) { left: 68%; top: 44%; }
.board-particles span:nth-child(11) { left: 79%; top: 83%; }
.board-particles span:nth-child(12) { left: 91%; top: 55%; }
.board-particles span:nth-child(13) { left: 8%; top: 88%; }
.board-particles span:nth-child(14) { left: 52%; top: 28%; }
.board-particles span:nth-child(15) { left: 63%; top: 91%; }
.board-particles span:nth-child(16) { left: 88%; top: 11%; }
.board-particles span:nth-child(17) { left: 39%; top: 37%; }
.board-particles span:nth-child(18) { left: 6%; top: 62%; }
@keyframes boardSpark {
  0%,100% { transform: translateY(0) scale(.5); opacity: .08; }
  50% { transform: translateY(-18px) scale(1.25); opacity: .65; }
}

.board-grid {
  display: grid;
  grid-template-columns: 1.7fr repeat(9, 1fr) 1.7fr;
  grid-template-rows: 1.7fr repeat(9, 1fr) 1.7fr;
  gap: 2px;
  width: min(760px, 96vw, calc(100vh - 34px));
  height: min(760px, 96vw, calc(100vh - 34px));
  position: relative;
  padding: 8px;
  border: 1px solid rgba(240,192,64,.22);
  background:
    linear-gradient(135deg, rgba(240,192,64,.18), transparent 18%, transparent 82%, rgba(0,245,212,.12)),
    rgba(4,5,14,.42);
  box-shadow:
    0 30px 80px rgba(0,0,0,.45),
    0 0 34px rgba(0,245,212,.1),
    inset 0 0 40px rgba(240,192,64,.05);
}

.board-center {
  grid-column: 2 / 11; grid-row: 2 / 11;
  position: relative; overflow: hidden;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  border-radius: 3px;
  border: 1px solid rgba(240,192,64,.16);
  background:
    radial-gradient(circle at 50% 52%, rgba(0,245,212,.08), transparent 30%),
    linear-gradient(155deg, rgba(12,16,34,.92), rgba(5,5,16,.88));
}

.center-bg { position: absolute; inset: 0; pointer-events: none; }
.cg1 {
  position: absolute; inset: 0;
  background: radial-gradient(ellipse 80% 70% at 50% 55%,
    rgba(46,125,255,.28) 0%, rgba(6,182,212,.12) 45%, transparent 72%);
}
.cg2 {
  position: absolute; bottom: 0; left: 10%; right: 10%; height: 40%;
  background: radial-gradient(ellipse, rgba(139,92,246,.15), transparent 70%);
  animation: gp 5s ease-in-out infinite alternate;
}
@keyframes gp { from{opacity:.5;transform:scaleX(.8)} to{opacity:1;transform:scaleX(1.1)} }
.kingdom-ring {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 58%;
  aspect-ratio: 1;
  transform: translate(-50%, -50%) rotateX(58deg);
  border: 2px solid rgba(240,192,64,.22);
  border-radius: 50%;
  box-shadow:
    0 0 0 18px rgba(240,192,64,.025),
    0 0 0 34px rgba(58,167,255,.035),
    0 0 34px rgba(58,167,255,.24);
}
.kingdom-ring::before,
.kingdom-ring::after {
  content: '';
  position: absolute;
  inset: 13%;
  border-radius: 50%;
  border: 1px dashed rgba(255,225,154,.24);
}
.kingdom-ring::after {
  inset: 28%;
  border-style: solid;
  border-color: rgba(58,167,255,.28);
  animation: portalSpin 11s linear infinite;
}
.kingdom-silhouette {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 54%;
  height: 30%;
  transform: translate(-50%, -40%);
  opacity: .55;
  background:
    linear-gradient(to top, rgba(0,0,0,.42), rgba(0,0,0,0) 62%),
    conic-gradient(from 45deg at 18% 70%, transparent 0 12%, rgba(255,225,154,.48) 13% 15%, transparent 16%),
    conic-gradient(from 45deg at 42% 62%, transparent 0 12%, rgba(127,211,252,.48) 13% 15%, transparent 16%),
    conic-gradient(from 45deg at 64% 66%, transparent 0 12%, rgba(255,225,154,.42) 13% 15%, transparent 16%),
    conic-gradient(from 45deg at 80% 58%, transparent 0 12%, rgba(127,211,252,.42) 13% 15%, transparent 16%);
  clip-path: polygon(0 100%, 0 68%, 8% 68%, 8% 50%, 16% 50%, 16% 28%, 25% 58%, 33% 58%, 33% 40%, 43% 20%, 52% 50%, 60% 50%, 60% 34%, 70% 14%, 78% 56%, 88% 56%, 88% 42%, 100% 42%, 100% 100%);
  filter: drop-shadow(0 0 14px rgba(58,167,255,.35));
}
.crystal {
  position: absolute; top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  width: 44%; padding-bottom: 44%;
  background: conic-gradient(from 0deg, rgba(139,92,246,.2), rgba(6,182,212,.24), rgba(240,192,64,.12), rgba(139,92,246,.2));
  clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
  animation: crystalSpin 16s linear infinite;
  filter: drop-shadow(0 0 18px rgba(0,245,212,.22));
}
@keyframes crystalSpin { to{transform:translate(-50%,-50%) rotate(360deg)} }
.portal-core {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 22%;
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background:
    radial-gradient(circle, rgba(255,255,255,.9) 0 6%, rgba(58,167,255,.9) 12%, rgba(64,34,170,.74) 38%, rgba(0,0,0,.85) 68%, transparent 70%);
  box-shadow:
    0 0 24px rgba(58,167,255,.62),
    0 0 54px rgba(155,92,255,.42);
  animation: portalPulse 2.2s ease-in-out infinite alternate;
}
@keyframes portalSpin { to { transform: rotate(360deg); } }
@keyframes portalPulse {
  from { transform: translate(-50%, -50%) scale(.94); filter: brightness(.94); }
  to { transform: translate(-50%, -50%) scale(1.08); filter: brightness(1.22); }
}

.center-logo {
  position: relative; z-index: 2; text-align: center;
  display: flex; flex-direction: column; align-items: center; gap: 2px;
  transform: translateY(-58%);
  text-shadow: 0 0 16px rgba(0,0,0,.74);
}
.cl-main {
  font-family: var(--font-d); font-weight: 900;
  font-size: clamp(9px, 2.2vw, 17px); letter-spacing: 3px;
  background: linear-gradient(135deg, var(--neon-gold), #fffbe0, #e8900a);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 0 6px rgba(240,192,64,.5));
}
.cl-en { font-family: var(--font-m); font-size: clamp(4px, 1vw, 7px); color: rgba(255,255,255,.2); letter-spacing: 1.5px; }
.cl-meta { font-family: var(--font-m); font-size: clamp(6px, 1.3vw, 10px); color: var(--neon-cyan); letter-spacing: 2px; margin-top: 2px; }
.cl-doom { font-family: var(--font-m); font-size: clamp(5px, 1vw, 8px); color: var(--neon-red); animation: pulse 1s infinite; }

/* 骰子 */
.center-dice {
  position: absolute; z-index: 4; left: 50%; bottom: 11%;
  transform: translateX(-50%);
  display: flex; flex-direction: column; align-items: center; gap: 5px;
}
.dice-pair { display: flex; gap: 7px; }
.single-die {
  width: clamp(26px, 4.5vw, 42px); height: clamp(26px, 4.5vw, 42px);
  border-radius: clamp(4px, .8vw, 7px);
  background: linear-gradient(135deg, rgba(20,16,40,.95), rgba(10,8,24,.98));
  border: 1.5px solid var(--dc, var(--neon-purple));
  box-shadow: 0 0 10px color-mix(in srgb, var(--dc) 35%, transparent);
  display: flex; align-items: center; justify-content: center;
}
.single-die.rolling { animation: dieRoll .1s ease-in-out infinite alternate; }
@keyframes dieRoll { from{transform:rotate(-12deg) scale(.92)} to{transform:rotate(12deg) scale(1.08)} }
.die-face { width: 76%; height: 76%; display: grid; grid-template-areas: "tl . tr" "ml c mr" "bl . br"; grid-template-columns: 1fr 1fr 1fr; grid-template-rows: 1fr 1fr 1fr; }
.dot { width: clamp(4px,.7vw,6px); height: clamp(4px,.7vw,6px); border-radius: 50%; background: var(--dc, var(--neon-purple)); box-shadow: 0 0 3px var(--dc); align-self: center; justify-self: center; }
.dot.tl{grid-area:tl} .dot.tr{grid-area:tr} .dot.ml{grid-area:ml} .dot.mr{grid-area:mr} .dot.c{grid-area:c} .dot.bl{grid-area:bl} .dot.br{grid-area:br}
.dice-total { display: flex; align-items: baseline; gap: 3px; animation: popIn .3s cubic-bezier(.175,.885,.32,1.275); }
.dt-n { font-family: var(--font-d); font-size: clamp(15px, 3vw, 26px); font-weight: 900; color: var(--dc, var(--neon-gold)); text-shadow: 0 0 12px var(--dc); line-height: 1; }
.dt-l { font-family: var(--font-m); font-size: clamp(7px, 1.2vw, 10px); color: var(--ink2); }

/* 移动提示 */
.moving-hint { position: relative; z-index: 2; display: flex; flex-direction: column; align-items: center; gap: 4px; margin-top: 6px; }
.mh-text { font-family: var(--font-m); font-size: clamp(7px, 1.3vw, 10px); letter-spacing: 2px; animation: pulse .8s infinite; }

/* 主题背景调色 */
.theme-cyber { background: radial-gradient(ellipse 70% 70% at 50% 50%, rgba(0,30,50,.6), transparent); }
.theme-arcane_table { background: radial-gradient(ellipse 78% 68% at 50% 52%, rgba(35,86,180,.28), transparent 62%); }
.theme-rpg_forest { background: radial-gradient(ellipse 70% 70% at 50% 50%, rgba(5,20,5,.8), transparent); }
.theme-rpg_dungeon { background: radial-gradient(ellipse 70% 70% at 50% 70%, rgba(20,5,5,.8), transparent); }
.theme-rpg_sky { background: radial-gradient(ellipse 70% 70% at 50% 40%, rgba(3,10,25,.8), transparent); }
.theme-rpg_desert { background: radial-gradient(ellipse 70% 70% at 50% 50%, rgba(20,12,3,.8), transparent); }
.theme-inkpunk { background: radial-gradient(ellipse 70% 70% at 50% 50%, rgba(15,8,3,.9), transparent); }
</style>
