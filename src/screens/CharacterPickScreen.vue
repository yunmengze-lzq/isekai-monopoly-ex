<template>
  <div class="pick-screen">
    <div class="pick-header">
      <button class="pick-back" @click="$emit('back')">← 返回</button>
      <span class="pick-title">选择你的化身</span>
      <span class="pick-hint">{{ room.humanPlayerCount }} 名真人 · 共 {{ room.playerCount }} 人</span>
    </div>

    <div class="pick-body">
      <!-- 角色网格 -->
      <div class="char-grid">
        <div
          v-for="c in CHARS" :key="c.id"
          class="char-card"
          :class="{ sel: selected === c.id }"
          :style="{ '--cc': c.color, '--cg': c.glow }"
          @click="selected = c.id"
        >
          <div class="char-portrait">
            <CharacterAvatar
              :characterId="c.id" :color="c.color" :glow="c.glow"
              :emoji="c.emoji"
              :state="selected === c.id ? 'skill' : 'idle'"
              :size="52"
            />
          </div>
          <div class="char-color-bar"></div>
          <div class="char-info">
            <div class="char-name">{{ c.name }}</div>
            <div class="char-origin">{{ c.origin }}</div>
            <div class="char-skill-tag">{{ c.s1.name }}</div>
            <div class="char-skill-desc">{{ c.s1.desc }}</div>
            <div class="char-passive">⊕ {{ c.s2.name }}：{{ c.s2.desc }}</div>
          </div>
          <div v-if="selected === c.id" class="char-sel-badge">✓ 已选</div>
        </div>
      </div>

      <!-- 选项栏 -->
      <div class="pick-options">
        <div class="opt-group">
          <span class="opt-label">初始资金</span>
          <div class="pills">
            <button v-for="m in moneyOpts" :key="m.v" class="pill"
              :class="{ on: startMoney === m.v }" @click="startMoney = m.v">{{ m.label }}</button>
          </div>
        </div>
        <div class="opt-group">
          <span class="opt-label">人数</span>
          <div class="pills">
            <button v-for="n in [2,3,4]" :key="n" class="pill"
              :class="{ on: playerCount === n }" @click="playerCount = n">{{ n }}人</button>
          </div>
        </div>
        <div class="opt-group">
          <span class="opt-label">棋盘</span>
          <div class="pills theme-pills">
            <button v-for="t in boardThemes" :key="t.id" class="pill"
              :class="{ on: settings.settings.boardTheme === t.id }"
              @click="settings.update('boardTheme', t.id)">
              {{ t.emoji }} {{ t.name }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="pick-footer">
      <span class="pick-status">{{ selected ? `已选：${selectedChar?.name}` : '请选择角色' }}</span>
      <button class="btn-primary" :disabled="!selected" @click="onEnter">
        踏 入 棋 局
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { CHARS } from '@/data/characters'
import { BOARD_THEMES } from '@/data/maps'
import { useSettingsStore } from '@/stores/settingsStore'
import CharacterAvatar from '@/components/characters/CharacterAvatar.vue'

import type { RoomConfig } from '@/stores/uiStore'

const props = defineProps<{ room: RoomConfig }>()

const emit = defineEmits<{
  back: []
  enter: [opts: { charId: string; playerCount: number; startMoney: number }]
}>()

const settings = useSettingsStore()
const selected = ref<string>('')
const playerCount = ref(props.room.playerCount)
const startMoney = ref(props.room.startMoney)
const boardThemes = BOARD_THEMES

const moneyOpts = [
  { v: 20000, label: '¥2万' },
  { v: 40000, label: '¥4万' },
  { v: 80000, label: '¥8万' },
]

const selectedChar = computed(() => CHARS.find(c => c.id === selected.value))

function onEnter() {
  if (!selected.value) return
  emit('enter', { charId: selected.value, playerCount: playerCount.value, startMoney: startMoney.value })
}
</script>

<style scoped>
.pick-screen {
  width: 100%; height: 100%;
  display: flex; flex-direction: column;
  background: radial-gradient(ellipse 60% 70% at 20% 40%, #0a1020, var(--paper) 65%);
  overflow: hidden;
}

.pick-header {
  display: flex; align-items: center; gap: 12px;
  padding: 14px 16px 10px;
  padding-top: calc(14px + var(--safe-top));
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}
.pick-back {
  font-family: var(--font-m); font-size: 11px; color: var(--ink2);
  border: 1px solid var(--border2); padding: 6px 12px; border-radius: 4px;
  transition: all .2s;
}
.pick-back:hover { color: var(--neon-gold); border-color: var(--neon-gold); }
.pick-title { font-family: var(--font-d); font-size: 20px; letter-spacing: 4px; color: var(--neon-gold); flex: 1; }
.pick-hint { font-family: var(--font-m); font-size: 9px; color: var(--ink2); letter-spacing: 1px; white-space: nowrap; }

.pick-body { flex: 1; overflow-y: auto; padding: 14px 12px; display: flex; flex-direction: column; gap: 14px; }

/* 角色网格 */
.char-grid {
  display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px;
}
@media (min-width: 480px) { .char-grid { grid-template-columns: repeat(3, 1fr); } }
@media (min-width: 700px) { .char-grid { grid-template-columns: repeat(5, 1fr); } }

.char-card {
  border: 1px solid var(--border); background: rgba(255,255,255,.015);
  cursor: pointer; transition: all .3s; position: relative; overflow: hidden;
  display: flex; flex-direction: column;
}
.char-card:hover { border-color: var(--cc); transform: translateY(-3px); box-shadow: 0 8px 24px var(--cg); }
.char-card.sel {
  border-color: var(--cc);
  box-shadow: 0 0 0 2px var(--cc), 0 8px 24px var(--cg);
  background: rgba(255,255,255,.04);
}

.char-portrait {
  padding: 12px; display: flex; justify-content: center;
  background: linear-gradient(180deg, rgba(0,0,0,.1), rgba(0,0,0,.3));
  border-bottom: 1px solid var(--border);
}
.char-color-bar { height: 2px; background: var(--cc); box-shadow: 0 0 6px var(--cg); }
.char-info { padding: 8px; flex: 1; }
.char-name { font-family: var(--font-d); font-size: 11px; letter-spacing: 1px; color: var(--cc); margin-bottom: 1px; }
.char-origin { font-size: 8px; color: var(--ink2); margin-bottom: 5px; }
.char-skill-tag {
  display: inline-block; font-family: var(--font-m); font-size: 8px;
  padding: 1px 5px; border: 1px solid var(--cc); color: var(--cc); margin-bottom: 3px; opacity: .85;
}
.char-skill-desc { font-size: 8px; color: var(--ink1); line-height: 1.5; }
.char-passive { font-size: 7px; color: var(--neon-purple); margin-top: 4px; opacity: .8; }

.char-sel-badge {
  position: absolute; top: 6px; right: 6px;
  font-family: var(--font-m); font-size: 8px; color: var(--neon-green);
  background: rgba(0,0,0,.7); padding: 2px 6px; border: 1px solid var(--neon-green);
}

/* 选项 */
.pick-options { display: flex; flex-direction: column; gap: 10px; }
.opt-group { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.opt-label { font-family: var(--font-u); font-size: 11px; color: var(--ink2); letter-spacing: 2px; white-space: nowrap; }
.pills { display: flex; gap: 5px; flex-wrap: wrap; }
.pill {
  padding: 5px 12px; border: 1px solid var(--border2);
  font-family: var(--font-m); font-size: 10px; color: var(--ink2);
  border-radius: 3px; transition: all .2s;
}
.pill.on { border-color: var(--neon-cyan); color: var(--neon-cyan); background: rgba(0,245,212,.07); }
.pill:hover:not(.on) { border-color: rgba(255,255,255,.3); }
.theme-pills .pill { font-size: 9px; }

/* 底部 */
.pick-footer {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 16px; border-top: 1px solid var(--border);
  padding-bottom: calc(12px + var(--safe-bottom));
  flex-shrink: 0;
  background: rgba(6,5,13,.8); backdrop-filter: blur(8px);
}
.pick-status { font-family: var(--font-m); font-size: 10px; color: var(--ink2); letter-spacing: 1px; }
.btn-primary {
  padding: 12px 28px; font-family: var(--font-d); font-size: 16px; letter-spacing: 6px;
  color: #0a0810; background: linear-gradient(135deg, var(--neon-gold), #d07800);
  clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%);
  transition: filter .2s, transform .2s;
}
.btn-primary:disabled { opacity: .3; cursor: not-allowed; }
.btn-primary:not(:disabled):hover { filter: brightness(1.15); transform: translateY(-2px); }
</style>
