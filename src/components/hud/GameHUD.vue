<template>
  <header class="hud">
    <span class="hud-logo">乱斗 EX</span>
    <div class="hud-stats">
      <span class="hud-stat">R<b>{{ round }}</b></span>
      <span class="hud-stat">S<b>{{ season }}</b></span>
    </div>
    <div v-if="apocalypse" class="hud-doom">☢ 末日</div>
    <div class="hud-flex"></div>
    <!-- 当前玩家指示 -->
    <div class="hud-current" v-if="currentPlayer">
      <div class="hud-dot" :style="{ background: currentPlayer.color, boxShadow: `0 0 6px ${currentPlayer.glow}` }"></div>
      <span class="hud-cur-name" :style="{ color: currentPlayer.color }">{{ currentPlayer.name }}</span>
    </div>
    <button class="hud-menu-btn" @click="$emit('menu')">☰</button>
  </header>
</template>

<script setup lang="ts">
import type { Player } from '@/types/game'

defineProps<{
  round: number
  season: number
  apocalypse: boolean
  currentPlayer?: Player
}>()
defineEmits<{ menu: [] }>()
</script>

<style scoped>
.hud {
  height: var(--hud-h);
  padding: 0 16px;
  padding-top: var(--safe-top);
  background: rgba(6,5,13,.85);
  border-bottom: 1px solid var(--border);
  backdrop-filter: blur(16px);
  display: flex; align-items: center; gap: 10px;
  flex-shrink: 0; z-index: 100;
}

.hud-logo {
  font-family: var(--font-d); font-size: 14px; letter-spacing: 3px;
  color: var(--neon-gold); white-space: nowrap;
}
.hud-stats { display: flex; gap: 8px; }
.hud-stat {
  font-family: var(--font-m); font-size: 10px; color: var(--ink2); letter-spacing: 1px;
}
.hud-stat b { color: var(--neon-cyan); font-size: 13px; }

.hud-doom {
  font-family: var(--font-m); font-size: 9px; letter-spacing: 2px;
  color: var(--neon-red); border: 1px solid var(--neon-red);
  padding: 2px 8px; animation: pulse 1s infinite;
}

.hud-flex { flex: 1; }

.hud-current {
  display: flex; align-items: center; gap: 6px;
  padding: 4px 10px; border: 1px solid var(--border2);
  background: rgba(255,255,255,.03);
}
.hud-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.hud-cur-name { font-family: var(--font-d); font-size: 11px; letter-spacing: 1px; white-space: nowrap; }

.hud-menu-btn {
  width: 36px; height: 36px;
  border: 1px solid var(--border2);
  display: flex; align-items: center; justify-content: center;
  font-size: 16px; color: var(--ink2);
  transition: all .2s; border-radius: 4px;
}
.hud-menu-btn:hover { border-color: var(--neon-gold); color: var(--neon-gold); }
</style>
