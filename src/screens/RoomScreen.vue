<template>
  <div class="room-screen">
    <div class="room-shell">
      <header class="room-header">
        <button class="room-back" @click="$emit('back')">← 返回</button>
        <div>
          <div class="room-title">创建房间</div>
          <div class="room-sub">本地多人房间 · 轮流操作同一棋盘</div>
        </div>
        <div class="room-code">{{ roomCode }}</div>
      </header>

      <main class="room-main">
        <section class="room-panel room-hero">
          <div class="portal-mini"></div>
          <div class="room-copy">
            <span class="room-kicker">ISEKAI TABLE</span>
            <h1>魔法棋桌大厅</h1>
            <p>配置真人玩家与 AI 数量，创建后进入选角。真人玩家会在各自回合手动掷骰、买地和使用商店。</p>
          </div>
        </section>

        <section class="room-panel controls">
          <label class="field">
            <span>房间名称</span>
            <input v-model="roomName" maxlength="14">
          </label>

          <div class="field">
            <span>总人数</span>
            <div class="seg">
              <button v-for="n in [2,3,4]" :key="n" :class="{ on: playerCount===n }" @click="setPlayerCount(n)">{{ n }} 人</button>
            </div>
          </div>

          <div class="field">
            <span>真人玩家</span>
            <div class="seg">
              <button v-for="n in humanOptions" :key="n" :class="{ on: humanPlayerCount===n }" @click="humanPlayerCount=n">{{ n }} 人</button>
            </div>
          </div>

          <div class="field">
            <span>初始资金</span>
            <div class="seg">
              <button v-for="m in moneyOpts" :key="m.v" :class="{ on: startMoney===m.v }" @click="startMoney=m.v">{{ m.label }}</button>
            </div>
          </div>

          <div class="field">
            <span>地图主题</span>
            <div class="theme-list">
              <button v-for="t in boardThemes" :key="t.id" :class="{ on: settings.settings.boardTheme===t.id }" @click="settings.update('boardTheme', t.id)">
                <b>{{ t.emoji }}</b>
                <span>{{ t.name }}</span>
              </button>
            </div>
          </div>
        </section>

        <section class="room-panel slots">
          <div class="slots-title">玩家席位</div>
          <div class="slot" v-for="i in playerCount" :key="i" :class="{ human: i <= humanPlayerCount }">
            <span class="slot-index">{{ i }}</span>
            <span class="slot-type">{{ i <= humanPlayerCount ? '真人玩家' : 'AI 托管' }}</span>
            <span class="slot-status">{{ i === 1 ? '房主' : '待分配角色' }}</span>
          </div>
        </section>
      </main>

      <footer class="room-footer">
        <span>{{ humanPlayerCount }} 真人 + {{ playerCount - humanPlayerCount }} AI</span>
        <button class="room-create" @click="createRoom">进入选角</button>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { BOARD_THEMES } from '@/data/maps'
import { useSettingsStore } from '@/stores/settingsStore'
import type { RoomConfig } from '@/stores/uiStore'

const emit = defineEmits<{ back: []; created: [cfg: RoomConfig] }>()
const settings = useSettingsStore()

const roomName = ref('异界棋桌')
const roomCode = ref('EX-' + Math.random().toString(36).slice(2, 6).toUpperCase())
const playerCount = ref(3)
const humanPlayerCount = ref(1)
const startMoney = ref(40000)
const boardThemes = BOARD_THEMES
const moneyOpts = [
  { v: 20000, label: '¥2万' },
  { v: 40000, label: '¥4万' },
  { v: 80000, label: '¥8万' },
]

const humanOptions = computed(() => Array.from({ length: playerCount.value }, (_, i) => i + 1))

function setPlayerCount(n: number) {
  playerCount.value = n
  humanPlayerCount.value = Math.min(humanPlayerCount.value, n)
}

function createRoom() {
  emit('created', {
    roomName: roomName.value.trim() || '异界棋桌',
    roomCode: roomCode.value,
    playerCount: playerCount.value,
    humanPlayerCount: humanPlayerCount.value,
    startMoney: startMoney.value,
  })
}
</script>

<style scoped>
.room-screen {
  width: 100%; height: 100%; overflow: hidden; position: relative;
  background:
    radial-gradient(circle at 50% 44%, rgba(58,167,255,.2), transparent 34%),
    linear-gradient(135deg, #050610, #081426 54%, #110918);
  color: var(--ink0);
}
.room-screen::before {
  content: ''; position: absolute; inset: 0; pointer-events: none;
  background: url('/ui-concepts/isekai-board-refresh.png') center / cover no-repeat;
  opacity: .16; filter: saturate(1.05) contrast(1.08);
}
.room-shell { position: relative; z-index: 1; height: 100%; display: flex; flex-direction: column; }
.room-header, .room-footer {
  display: flex; align-items: center; gap: 16px;
  padding: 16px 22px; border-bottom: 1px solid rgba(240,192,64,.22);
  background: rgba(6,10,22,.82); backdrop-filter: blur(18px);
}
.room-footer { border-top: 1px solid rgba(240,192,64,.22); border-bottom: 0; justify-content: space-between; }
.room-back { border: 1px solid var(--border2); padding: 8px 12px; color: var(--ink2); }
.room-title { font-family: var(--font-d); color: var(--neon-gold); font-size: 22px; letter-spacing: 4px; }
.room-sub, .room-footer span { font-family: var(--font-m); color: var(--ink2); font-size: 11px; letter-spacing: 1px; }
.room-code { margin-left: auto; color: var(--neon-cyan); border: 1px solid rgba(0,245,212,.32); padding: 8px 14px; font-family: var(--font-m); letter-spacing: 3px; }
.room-main { flex: 1; min-height: 0; overflow: auto; display: grid; grid-template-columns: 1.1fr 1fr .8fr; gap: 16px; padding: 18px; }
.room-panel {
  border: 1px solid rgba(240,192,64,.18);
  background: linear-gradient(145deg, rgba(255,255,255,.045), rgba(5,8,18,.78));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.05), 0 18px 42px rgba(0,0,0,.28);
}
.room-hero { position: relative; display: flex; align-items: center; justify-content: center; overflow: hidden; min-height: 420px; }
.portal-mini { width: min(330px, 70%); aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, #fff 0 3%, #3aa7ff 10%, #241275 42%, transparent 68%); box-shadow: 0 0 60px rgba(58,167,255,.5); animation: portalPulse 2s ease-in-out infinite alternate; }
.room-copy { position: absolute; left: 28px; right: 28px; bottom: 28px; text-shadow: 0 2px 16px #000; }
.room-kicker { font-family: var(--font-m); color: var(--neon-cyan); font-size: 10px; letter-spacing: 4px; }
h1 { font-family: var(--font-d); font-size: 38px; letter-spacing: 6px; color: var(--neon-gold); margin: 8px 0; }
p { color: var(--ink1); line-height: 1.8; max-width: 520px; }
.controls { padding: 18px; display: flex; flex-direction: column; gap: 16px; }
.field { display: flex; flex-direction: column; gap: 8px; }
.field > span, .slots-title { font-family: var(--font-m); font-size: 10px; color: var(--ink2); letter-spacing: 3px; }
input { height: 42px; border: 1px solid rgba(240,192,64,.22); background: rgba(0,0,0,.26); padding: 0 12px; color: var(--ink0); }
.seg, .theme-list { display: flex; flex-wrap: wrap; gap: 8px; }
.seg button, .theme-list button {
  border: 1px solid var(--border2); color: var(--ink2); padding: 9px 13px;
  background: rgba(255,255,255,.02); transition: all .2s;
}
.seg button.on, .theme-list button.on { border-color: var(--neon-cyan); color: var(--neon-cyan); background: rgba(0,245,212,.07); }
.theme-list button { display: flex; align-items: center; gap: 6px; }
.slots { padding: 18px; display: flex; flex-direction: column; gap: 10px; }
.slot { display: grid; grid-template-columns: 34px 1fr auto; align-items: center; gap: 10px; border: 1px solid var(--border); padding: 12px; background: rgba(0,0,0,.18); }
.slot.human { border-color: rgba(240,192,64,.3); }
.slot-index { width: 26px; height: 26px; display: grid; place-items: center; border-radius: 50%; background: rgba(240,192,64,.12); color: var(--neon-gold); font-family: var(--font-m); }
.slot-type { color: var(--ink0); }
.slot-status { color: var(--ink2); font-size: 11px; }
.room-create { padding: 13px 34px; color: #0a0810; background: linear-gradient(135deg, var(--neon-gold), #d07800); font-family: var(--font-d); font-size: 17px; letter-spacing: 5px; clip-path: polygon(9px 0,100% 0,calc(100% - 9px) 100%,0 100%); }
@keyframes portalPulse { from { transform: scale(.96); } to { transform: scale(1.05); } }
@media (max-width: 980px) {
  .room-main { grid-template-columns: 1fr; }
  .room-hero { min-height: 260px; }
}
</style>
