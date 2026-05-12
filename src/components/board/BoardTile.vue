<template>
  <div
    class="tile"
    :class="[
      `tile-${tile.type}`,
      `theme-${theme}`,
      {
        corner: isCorner,
        owned: tile.owner !== null,
        highlighted: highlighted,
        cursed: tile.cursed,
      }
    ]"
    :style="tileStyle"
    :title="tile.name"
    @click="$emit('click')"
  >
    <!-- 拥有者颜色顶条 -->
    <div v-if="tile.type==='prop' && tile.owner !== null" class="owner-bar"
      :style="{ background: ownerColor, boxShadow: `0 0 6px ${ownerGlow}` }">
    </div>

    <!-- 地产级别条（底部） -->
    <div v-if="tile.type==='prop' && tile.level > 0" class="level-bar">
      <div v-for="l in tile.level" :key="l" class="level-pip"
        :style="{ background: ownerColor || tile.tierColor }"></div>
    </div>

    <!-- 角格 -->
    <template v-if="isCorner">
      <div class="corner-icon">{{ tile.icon }}</div>
      <div class="corner-name">{{ tile.name }}</div>
    </template>

    <!-- 普通格 -->
    <template v-else>
      <div class="tile-color-bar" v-if="tile.type==='prop'" :style="{ background: tile.tierColor }"></div>
      <div class="tile-icon">{{ tile.icon || typeIcon }}</div>
      <div class="tile-name">{{ tile.name }}</div>
      <template v-if="tile.type==='prop'">
        <div class="tile-price">{{ fmtShort(tile.price) }}</div>
      </template>
    </template>

    <!-- 玩家棋子 -->
    <div v-if="players.length" class="tile-tokens">
      <div v-for="p in players" :key="p.id" class="token-wrap"
        :style="{ '--tc': p.color, '--tg': p.glow }">
        <CharacterAvatar
          :characterId="p.id" :color="p.color" :glow="p.glow"
          :emoji="p.emoji" state="idle"
          :size="isCorner ? 26 : 18"
        />
      </div>
    </div>

    <!-- 诅咒图标 -->
    <div v-if="tile.cursed" class="curse-mark">🔥</div>

    <!-- 高亮路径指示 -->
    <div v-if="highlighted" class="highlight-glow"></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Tile, Player } from '@/types/game'
import CharacterAvatar from '@/components/characters/CharacterAvatar.vue'
import { fmtShort } from '@/utils/format'

const props = defineProps<{
  tile: Tile
  players: Player[]
  theme: string
  highlighted?: boolean
  allPlayers?: Player[]  // 用于查询拥有者颜色
}>()

defineEmits<{ click: [] }>()

const isCorner = computed(() => [0, 10, 20, 30].includes(props.tile.idx))

const TYPE_ICONS: Record<string, string> = {
  start:'🌀', jail:'⛓️', hangar:'✈️', hospital:'🏥',
  chance:'❓', fate:'🔮', event:'⚡', tax:'💸', shop:'🛍️'
}
const typeIcon = computed(() => TYPE_ICONS[props.tile.type] || '🏠')

// 拥有者颜色（用于顶条）
const ownerColor = computed(() => {
  if (props.tile.owner === null || !props.allPlayers) return ''
  return props.allPlayers[props.tile.owner]?.color || ''
})
const ownerGlow = computed(() => {
  if (props.tile.owner === null || !props.allPlayers) return ''
  return props.allPlayers[props.tile.owner]?.glow || ''
})

const tileStyle = computed(() => {
  const s: Record<string, string> = {}
  if (props.tile.owner !== null && ownerColor.value) {
    s['--oc'] = ownerColor.value
    s['--og'] = ownerGlow.value
  }
  return s
})
</script>

<style scoped>
.tile {
  position: relative; overflow: hidden;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  border: 1px solid rgba(255,255,255,.07);
  background: rgba(10,8,18,.82);
  cursor: pointer; transition: all .15s;
  min-height: 0; min-width: 0;
  padding: 2px 1px; gap: 1px;
  user-select: none;
}
.tile:hover { z-index: 5; border-color: rgba(255,255,255,.25); background: rgba(255,255,255,.04); }

/* 拥有者高亮 */
.tile.owned {
  border-color: var(--oc, rgba(255,255,255,.12));
  background: rgba(0,0,0,.6);
}
.tile.owned::after {
  content: ''; position: absolute; inset: 0;
  background: var(--oc); opacity: .06;
  pointer-events: none;
}

/* 高亮（移动路径） */
.tile.highlighted {
  border-color: rgba(0,245,212,.7) !important;
  box-shadow: 0 0 12px rgba(0,245,212,.4), inset 0 0 8px rgba(0,245,212,.1);
  z-index: 8;
}
.highlight-glow {
  position: absolute; inset: 0;
  background: rgba(0,245,212,.12);
  pointer-events: none;
  animation: hlPulse .6s ease-in-out infinite alternate;
}
@keyframes hlPulse { from{opacity:.6} to{opacity:1} }

/* 诅咒 */
.tile.cursed { border-color: rgba(239,68,68,.5) !important; }
.curse-mark { position: absolute; top: 1px; left: 1px; font-size: 7px; animation: pulse 1s infinite; }

/* 角格 */
.tile.corner {
  background: rgba(15,10,28,.92);
  border-color: rgba(240,192,64,.2);
}
.corner-icon { font-size: clamp(12px, 2.5vw, 20px); }
.corner-name { font-family: var(--font-d); font-size: clamp(5px, 1.1vw, 9px); color: var(--neon-gold); letter-spacing: .5px; text-align: center; }

/* 色条（地产主题色，顶部） */
.tile-color-bar { position: absolute; top: 0; left: 0; right: 0; height: 3px; }

/* 拥有者色条（顶部，覆盖主题色条） */
.owner-bar {
  position: absolute; top: 0; left: 0; right: 0; height: 4px;
  z-index: 2;
}

/* 等级点（底部） */
.level-bar { position: absolute; bottom: 0; left: 0; right: 0; display: flex; gap: 1px; padding: 1px; }
.level-pip { flex: 1; height: 3px; border-radius: 1px; }

/* 内容 */
.tile-icon { font-size: clamp(8px, 1.8vw, 14px); line-height: 1; }
.tile-name {
  font-family: var(--font-d); font-size: clamp(4.5px, 0.9vw, 7.5px);
  color: var(--ink1); text-align: center; line-height: 1.3;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  max-width: 100%;
}
.tile-price { font-family: var(--font-m); font-size: clamp(4px, .8vw, 7px); color: var(--neon-gold); letter-spacing: .3px; }

/* 玩家棋子 */
.tile-tokens { position: absolute; bottom: 2px; right: 1px; display: flex; flex-wrap: wrap; gap: 1px; pointer-events: none; max-width: 100%; }
.token-wrap { filter: drop-shadow(0 0 4px var(--tc)); animation: tokenFloat 2s ease-in-out infinite; }
@keyframes tokenFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-2px)} }

/* ── 主题变体 ── */
/* 赛博 */
.tile.theme-cyber { border-color: rgba(0,245,212,.12); background: rgba(0,8,18,.85); }
.tile.theme-cyber:hover { border-color: rgba(0,245,212,.5); }
.tile.theme-cyber .tile-name { color: #7dd3fc; }
.tile.theme-cyber .tile-price { color: var(--neon-green); }

/* 魔法棋桌 */
.tile.theme-arcane_table {
  border-color: rgba(240,192,64,.22);
  background:
    radial-gradient(circle at 50% 0%, rgba(255,255,255,.08), transparent 36%),
    linear-gradient(180deg, rgba(25,33,54,.94), rgba(10,14,28,.96));
  box-shadow:
    inset 0 0 0 1px rgba(255,255,255,.045),
    inset 0 -12px 18px rgba(0,0,0,.18);
}
.tile.theme-arcane_table:hover {
  border-color: rgba(240,192,64,.55);
  box-shadow: 0 12px 24px rgba(0,0,0,.28), 0 0 20px rgba(240,192,64,.16);
}
.tile.theme-arcane_table .tile-name { color: #fff0c0; }
.tile.theme-arcane_table .tile-price { color: #ffd86b; }

/* RPG森林 */
.tile.theme-rpg_forest { border-color: rgba(74,222,128,.15); background: rgba(5,14,5,.88); }
.tile.theme-rpg_forest:hover { border-color: rgba(74,222,128,.5); }
.tile.theme-rpg_forest .tile-name { color: #a3e635; }

/* RPG地下城 */
.tile.theme-rpg_dungeon { border-color: rgba(220,38,38,.18); background: rgba(10,4,6,.9); }
.tile.theme-rpg_dungeon:hover { border-color: rgba(220,38,38,.5); }
.tile.theme-rpg_dungeon .tile-name { color: #fca5a5; }

/* RPG空岛 */
.tile.theme-rpg_sky { border-color: rgba(125,211,252,.15); background: rgba(3,6,16,.88); border-radius: 3px; }
.tile.theme-rpg_sky:hover { border-color: rgba(125,211,252,.5); }
.tile.theme-rpg_sky .tile-name { color: #bae6fd; }

/* RPG沙漠 */
.tile.theme-rpg_desert { border-color: rgba(251,191,36,.18); background: rgba(14,9,4,.9); }
.tile.theme-rpg_desert:hover { border-color: rgba(251,191,36,.5); }
.tile.theme-rpg_desert .tile-name { color: #fde68a; }

/* 国风 */
.tile.theme-inkpunk { border-color: rgba(240,192,64,.15); background: rgba(10,6,4,.92); border-radius: 0; }
.tile.theme-inkpunk .tile-name { font-family: var(--font-d); color: #fde68a; }
</style>
