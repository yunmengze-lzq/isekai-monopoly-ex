<template>
  <div class="end-screen">
    <div class="end-stars" ref="starsEl"></div>

    <div class="end-body">
      <div class="end-crown">👑</div>
      <div class="end-title">最终结局</div>
      <div class="end-sub">ISEKAI MONOPOLY EX · GAME OVER</div>

      <div class="end-rankings">
        <div
          v-for="(entry, i) in rankings" :key="entry.player.id"
          class="rank-row"
          :class="{ winner: i === 0 }"
          :style="{ '--pc': entry.player.color, '--pg': entry.player.glow, '--delay': i * 0.12 + 's' }"
        >
          <div class="rank-no">{{ ['🥇','🥈','🥉','4️⃣','5️⃣'][i] || (i+1) }}</div>
          <div class="rank-avatar">
            <CharacterAvatar
              :characterId="entry.player.id"
              :color="entry.player.color"
              :glow="entry.player.glow"
              :emoji="entry.player.emoji"
              :state="i === 0 ? 'win' : 'lose'"
              :size="i === 0 ? 52 : 36"
            />
          </div>
          <div class="rank-info">
            <div class="rank-name">{{ entry.player.name }}</div>
            <div class="rank-type">{{ entry.player.isHuman ? '你' : 'AI' }}</div>
            <div class="rank-assets">{{ fmtShort(entry.assets) }}</div>
          </div>
          <div class="rank-bar-wrap">
            <div class="rank-bar" :style="{ width: entry.pct + '%' }"></div>
          </div>
        </div>
      </div>

      <div class="end-stats">
        <div class="stat-chip">第 {{ round }} 回合</div>
        <div class="stat-chip">第 {{ season }} 赛季</div>
      </div>

      <div class="end-actions">
        <button class="btn-primary" @click="$emit('restart')">再 战 一 局</button>
        <button class="btn-secondary" @click="$emit('home')">返 回 主 页</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { fmtShort } from '@/utils/format'
import CharacterAvatar from '@/components/characters/CharacterAvatar.vue'

defineEmits<{ restart: [], home: [] }>()

const G = useGameStore()
const starsEl = ref<HTMLElement>()

const round = computed(() => G.state.round)
const season = computed(() => G.state.season)

const rankings = computed(() => {
  const maxAssets = Math.max(...G.state.players.map(p => G.totalAssets(p)), 1)
  return [...G.state.players]
    .map(p => ({ player: p, assets: G.totalAssets(p), pct: Math.round(G.totalAssets(p) / maxAssets * 100) }))
    .sort((a, b) => b.assets - a.assets)
})

onMounted(() => {
  if (!starsEl.value) return
  for (let i = 0; i < 60; i++) {
    const s = document.createElement('div')
    s.className = 'star'
    const size = Math.random() * 3 + 1
    s.style.cssText = `width:${size}px;height:${size}px;left:${Math.random()*100}%;top:${Math.random()*100}%;--sd:${2+Math.random()*4}s;--ss:${Math.random()*4}s;`
    starsEl.value.appendChild(s)
  }
})
</script>

<style scoped>
.end-screen {
  position: relative; width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center;
  background: radial-gradient(ellipse 120% 80% at 50% 30%, #1a0830, var(--paper));
  overflow: hidden;
}
.end-stars { position: absolute; inset: 0; pointer-events: none; }
:deep(.star) {
  position: absolute; border-radius: 50%; background: white;
  animation: starPulse var(--sd, 3s) var(--ss, 0s) infinite ease-in-out;
}
@keyframes starPulse { 0%,100%{opacity:.04;transform:scale(1)} 50%{opacity:.9;transform:scale(1.8)} }

.end-body {
  position: relative; z-index: 2;
  display: flex; flex-direction: column; align-items: center;
  gap: 16px; padding: 24px 20px; width: 100%; max-width: 500px;
  overflow-y: auto; max-height: 100vh;
}

.end-crown { font-size: 48px; animation: float 3s ease-in-out infinite; filter: drop-shadow(0 0 20px var(--neon-gold)); }
.end-title {
  font-family: var(--font-d); font-size: clamp(28px, 8vw, 48px); letter-spacing: 8px;
  background: linear-gradient(135deg, var(--neon-gold), #fffbe0, #e8900a);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 0 20px rgba(240,192,64,.5));
}
.end-sub { font-family: var(--font-m); font-size: 9px; letter-spacing: 5px; color: var(--neon-purple); }

.end-rankings { width: 100%; display: flex; flex-direction: column; gap: 6px; }

.rank-row {
  display: flex; align-items: center; gap: 10px;
  border: 1px solid var(--border); background: rgba(255,255,255,.02);
  padding: 10px 12px; position: relative; overflow: hidden;
  animation: slideUp .5s var(--delay, 0s) both;
}
.rank-row.winner {
  border-color: var(--neon-gold);
  background: rgba(240,192,64,.04);
  box-shadow: 0 0 20px rgba(240,192,64,.15);
}
.rank-no { font-size: 20px; width: 28px; text-align: center; flex-shrink: 0; }
.rank-avatar { flex-shrink: 0; }
.rank-info { flex: 1; min-width: 0; }
.rank-name { font-family: var(--font-d); font-size: 13px; color: var(--pc); letter-spacing: 1px; }
.rank-type { font-size: 8px; color: var(--ink2); font-family: var(--font-m); letter-spacing: 1px; }
.rank-assets { font-family: var(--font-m); font-size: 15px; font-weight: 700; color: var(--neon-gold); }
.rank-bar-wrap { position: absolute; left: 0; bottom: 0; right: 0; height: 2px; background: rgba(255,255,255,.04); }
.rank-bar { height: 100%; background: var(--pc); box-shadow: 0 0 4px var(--pg); transition: width .8s .3s; }

.end-stats { display: flex; gap: 8px; }
.stat-chip {
  padding: 5px 14px; border: 1px solid var(--border2);
  font-family: var(--font-m); font-size: 10px; color: var(--ink2); letter-spacing: 2px;
}

.end-actions { display: flex; flex-direction: column; gap: 8px; align-items: center; width: 100%; }
.btn-primary {
  padding: 14px 0; width: min(300px, 100%);
  font-family: var(--font-d); font-size: 18px; letter-spacing: 8px;
  color: #0a0810; background: linear-gradient(135deg, var(--neon-gold), #d07800);
  clip-path: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
  transition: filter .2s, transform .2s;
}
.btn-primary:hover { filter: brightness(1.15); transform: translateY(-2px); }
.btn-secondary {
  padding: 10px 28px; border: 1px solid var(--border2); color: var(--ink2);
  font-family: var(--font-u); font-size: 12px; letter-spacing: 4px; transition: all .2s;
}
.btn-secondary:hover { border-color: var(--neon-cyan); color: var(--neon-cyan); }
</style>
