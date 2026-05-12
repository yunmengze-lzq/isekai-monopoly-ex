<template>
  <div class="gs-root" :class="{ 'is-mobile': isMobile }">

    <!-- ════════════════════════════════
         桌面布局: 左栏 | 棋盘 | 右栏
    ════════════════════════════════ -->
    <template v-if="!isMobile">
      <!-- 左栏：玩家信息 + 资金 + 行动 -->
      <aside class="gs-left">
        <div class="left-header">
          <span class="brand-text">乱斗 EX</span>
          <div class="round-badge">R{{ G.state.round }}·S{{ G.state.season }}</div>
          <button class="menu-icon-btn" @click="showMenu=true">☰</button>
        </div>

        <!-- 玩家卡片列表 -->
        <div class="players-section">
          <div class="section-label">玩 家 信 息</div>
          <div class="player-list">
            <div v-for="(p,i) in G.state.players" :key="p.id"
              class="pl-card" :class="{ active: G.state.turn===i, bankrupt: p.bankrupt }"
              :style="{ '--pc': p.color, '--pg': p.glow }">
              <div class="plc-glow"></div>
              <div class="plc-avatar">
                <CharacterAvatar :characterId="p.id" :color="p.color" :glow="p.glow"
                  :emoji="p.emoji" :state="avatarState(p, i)" :size="44"/>
              </div>
              <div class="plc-body">
                <div class="plc-top">
                  <span class="plc-name">{{ p.name }}</span>
                  <span class="plc-tag" v-if="p.isHuman">你</span>
                  <span class="plc-tag ai" v-else>AI</span>
                </div>
                <div class="plc-money">{{ fmt(p.money) }}</div>
                <div class="plc-bar-wrap">
                  <div class="plc-bar" :style="{ width: assetPct(p)+'%' }"></div>
                </div>
                <div class="plc-props">
                  <div v-for="idx in p.props" :key="idx" class="prop-dot"
                    :class="`lv${G.state.map[idx]?.level||0}`"
                    :style="{ background: G.state.map[idx]?.tierColor||p.color }"
                    :title="G.state.map[idx]?.name"/>
                </div>
              </div>
              <div class="plc-pos">格{{ p.pos }}</div>
            </div>
          </div>
        </div>

        <!-- 资金面额 -->
        <div class="money-section">
          <div class="section-label">当前玩家</div>
          <div class="cur-player-strip" :style="{ '--pc': G.currentPlayer?.color }">
            <CharacterAvatar v-if="G.currentPlayer"
              :characterId="G.currentPlayer.id" :color="G.currentPlayer.color"
              :glow="G.currentPlayer.glow" :emoji="G.currentPlayer.emoji"
              :state="currentAvatarState" :size="36"/>
            <div class="cps-info">
              <div class="cps-name">{{ G.currentPlayer?.name }}</div>
              <div class="cps-money">{{ fmt(G.currentPlayer?.money||0) }}</div>
            </div>
          </div>
        </div>

        <!-- 操作区 -->
        <div class="action-section">
          <div class="section-label">行 动</div>

          <!-- 骰子展示 -->
          <div class="dice-display" :style="{ '--dc': G.currentPlayer?.color||'var(--neon-purple)' }">
            <div class="dd-die" :class="{ rolling: isRolling }">
              <div class="die-face">
                <span v-for="d in dotMap[d1]" :key="d" class="dot" :class="d"></span>
              </div>
            </div>
            <div class="dd-plus">+</div>
            <div class="dd-die" :class="{ rolling: isRolling }" style="animation-delay:.05s">
              <div class="die-face">
                <span v-for="d in dotMap[d2]" :key="d" class="dot" :class="d"></span>
              </div>
            </div>
            <div class="dd-total" v-if="diceTotal>0 && !isRolling">
              <span class="dt-n">={{ diceTotal }}</span>
              <span class="dt-l">点</span>
            </div>
          </div>

          <!-- 主按钮 -->
          <button class="btn-roll" :disabled="!canRoll||isRolling" @click="onRoll"
            :style="{ '--bc': G.currentPlayer?.color||'var(--neon-gold)' }">
            <span v-if="isRolling" class="rolling-text">掷骰中…</span>
            <span v-else-if="!canAct" class="rolling-text">等待中…</span>
            <span v-else>🎲 掷 骰 子</span>
          </button>

          <!-- 技能 + 商店 -->
          <div class="sub-actions">
            <button class="btn-skill" :disabled="!canSkill"
              :class="{ ready: canSkill }"
              :style="{ '--bc': G.currentPlayer?.color }"
              @click="onSkill">
              ⚡ {{ currentSkillName }}
              <span v-if="(G.currentPlayer?.skillCd||0)>0" class="cd-pip">{{ G.currentPlayer?.skillCd }}</span>
            </button>
            <button class="btn-shop" :disabled="!isHumanTurn" @click="openShop">🛍 商店</button>
          </div>

          <!-- 技能描述 -->
          <div class="skill-hint" v-if="canAct">
            <span class="sh-name">{{ currentSkillName }}</span>
            <span class="sh-desc">{{ currentSkillDesc }}</span>
            <span class="sh-cd" v-if="(G.currentPlayer?.skillCd||0)>0">CD {{ G.currentPlayer?.skillCd }}</span>
          </div>
        </div>

        <!-- AI 回合提示 -->
        <div class="ai-turn" v-if="!isHumanTurn && G.state.phase!=='idle'">
          <div class="ai-spinner"></div>
          {{ G.currentPlayer?.name }} 思考中…
        </div>
      </aside>

      <!-- 中央棋盘 -->
      <main class="gs-board">
        <GameBoard
          :tiles="G.state.map" :players="G.state.players"
          :theme="settings.settings.boardTheme"
          :season="G.state.season" :round="G.state.round"
          :apocalypse="G.state.apocalypse"
          :isRolling="isRolling" :d1="d1" :d2="d2"
          :diceTotal="diceTotal" :showDice="true"
          :currentColor="G.currentPlayer?.color||'#8b5cf6'"
          :movingPlayer="movingPlayer"
          :highlightedTile="highlightedTile"
          :trailTiles="trailTiles"
          @tile-click="onTileClick"
        />
        <div class="table-command-dock">
          <button class="dock-btn roll" :disabled="!canRoll||isRolling" @click="onRoll"
            :style="{ '--bc': G.currentPlayer?.color||'var(--neon-gold)' }">
            <span class="dock-ico">🎲</span>
            <span>{{ isRolling ? '掷骰中' : '掷骰子' }}</span>
          </button>
          <button class="dock-btn skill" :disabled="!canSkill" @click="onSkill">
            <span class="dock-ico">⚡</span>
            <span>{{ currentSkillName }}</span>
          </button>
          <button class="dock-btn shop" :disabled="!isHumanTurn" @click="openShop">
            <span class="dock-ico">🛍</span>
            <span>商店</span>
          </button>
        </div>
        <!-- 末日横幅 -->
        <div class="doom-banner" v-if="G.state.apocalypse">☢ 末 日 降 临 ☢</div>
      </main>

      <!-- 右栏：战报 + 卡牌预览 -->
      <aside class="gs-right">
        <div class="right-header">
          <span class="section-label">战 报 日 志</span>
          <button class="hdr-btn" @click="showSettings=true">⚙</button>
        </div>

        <!-- AI旁白 -->
        <div class="narrator-box" :class="{ active: !!narratorText }">
          <span class="nb-label">旁白</span>
          <span class="nb-text">{{ narratorText || '等待事件发生…' }}</span>
        </div>

        <!-- 日志 -->
        <div class="log-scroll" ref="logEl">
          <div v-for="(e,i) in logEntries" :key="i"
            class="log-row" :class="e.cls">
            <span class="lr-r">R{{ e.round }}</span>{{ e.text }}
          </div>
        </div>

        <!-- 当前格信息 -->
        <div class="tile-info-box" v-if="selectedTile">
          <div class="tib-header">
            <span class="tib-icon">{{ selectedTile.icon||'🏠' }}</span>
            <div>
              <div class="tib-name">{{ selectedTile.name }}</div>
              <div class="tib-type">{{ tileTypeName(selectedTile.type) }}</div>
            </div>
            <button class="tib-close" @click="selectedTile=null">✕</button>
          </div>
          <div class="tib-body" v-if="selectedTile.type==='prop'">
            <div class="tib-row"><span>售价</span><span :style="{color:'var(--neon-gold)'}">{{ fmt(selectedTile.price) }}</span></div>
            <div class="tib-row"><span>租金</span><span :style="{color:'var(--neon-red)'}">{{ fmt(selectedTile.rent) }}</span></div>
            <div class="tib-row" v-if="selectedTile.owner!==null">
              <span>持有者</span>
              <span :style="{color: G.state.players[selectedTile.owner]?.color}">
                {{ G.state.players[selectedTile.owner]?.name }}
              </span>
            </div>
            <div class="tib-row"><span>等级</span><span>Lv{{ selectedTile.level+1 }}</span></div>
          </div>
        </div>

        <!-- 地产色环图例 -->
        <div class="legend-box">
          <div class="section-label" style="margin-bottom:6px">地 产 图 例</div>
          <div class="legend-grid">
            <div v-for="(p,i) in G.state.players" :key="i" class="legend-item">
              <div class="li-dot" :style="{ background: p.color, boxShadow: `0 0 4px ${p.glow}` }"></div>
              <span :style="{ color: p.color }">{{ p.name }}</span>
              <span class="li-count">{{ p.props.length }}块</span>
            </div>
          </div>
        </div>
      </aside>
    </template>

    <!-- ════════════════════════════════
         手机布局: 全屏棋盘 + bottom
    ════════════════════════════════ -->
    <template v-else>
      <!-- 顶部迷你HUD -->
      <div class="mob-hud">
        <div class="mob-turn" :style="{ '--pc': G.currentPlayer?.color }">
          <div class="mt-dot"></div>
          <span>{{ G.currentPlayer?.name }}</span>
          <span class="mt-money">{{ fmtShort(G.currentPlayer?.money||0) }}</span>
        </div>
        <div class="mob-round">R{{ G.state.round }}·S{{ G.state.season }}</div>
        <button class="mob-menu-btn" @click="showMenu=true">☰</button>
      </div>

      <!-- 棋盘主体 -->
      <div class="mob-board-wrap" :class="{ active: ui.bottomTab==='board' }">
        <GameBoard
          :tiles="G.state.map" :players="G.state.players"
          :theme="settings.settings.boardTheme"
          :season="G.state.season" :round="G.state.round"
          :apocalypse="G.state.apocalypse"
          :isRolling="isRolling" :d1="d1" :d2="d2"
          :diceTotal="diceTotal" :showDice="true"
          :currentColor="G.currentPlayer?.color||'#8b5cf6'"
          :movingPlayer="movingPlayer"
          :highlightedTile="highlightedTile"
          :trailTiles="trailTiles"
          @tile-click="onTileClick"
        />
        <div class="doom-banner" v-if="G.state.apocalypse">☢ 末 日 ☢</div>
      </div>

      <!-- 手机玩家面板 -->
      <div class="mob-players-wrap" :class="{ active: ui.bottomTab==='players' }">
        <div class="mob-scroll">
          <div v-for="(p,i) in G.state.players" :key="p.id"
            class="pl-card mob" :class="{ active: G.state.turn===i, bankrupt: p.bankrupt }"
            :style="{ '--pc': p.color, '--pg': p.glow }">
            <div class="plc-glow"></div>
            <div class="plc-avatar">
              <CharacterAvatar :characterId="p.id" :color="p.color" :glow="p.glow"
                :emoji="p.emoji" :state="avatarState(p, i)" :size="38"/>
            </div>
            <div class="plc-body">
              <div class="plc-top">
                <span class="plc-name">{{ p.name }}</span>
                <span class="plc-tag" v-if="p.isHuman">你</span>
              </div>
              <div class="plc-money">{{ fmt(p.money) }}</div>
              <div class="plc-bar-wrap"><div class="plc-bar" :style="{ width: assetPct(p)+'%' }"></div></div>
              <div class="plc-props">
                <div v-for="idx in p.props" :key="idx" class="prop-dot"
                  :class="`lv${G.state.map[idx]?.level||0}`"
                  :style="{ background: G.state.map[idx]?.tierColor||p.color }"/>
              </div>
            </div>
            <div class="plc-pos">格{{ p.pos }}</div>
          </div>
        </div>
      </div>

      <!-- 手机日志面板 -->
      <div class="mob-log-wrap" :class="{ active: ui.bottomTab==='log' }">
        <div class="narrator-box mob" :class="{ active: !!narratorText }">
          <span class="nb-label">旁白</span>
          <span class="nb-text">{{ narratorText||'等待事件…' }}</span>
        </div>
        <div class="log-scroll" ref="logElMob" style="flex:1">
          <div v-for="(e,i) in logEntries" :key="i" class="log-row" :class="e.cls">
            <span class="lr-r">R{{ e.round }}</span>{{ e.text }}
          </div>
        </div>
      </div>

      <!-- 手机底部操作区 -->
      <div class="mob-bottom">
        <!-- Tab切换 -->
        <div class="mob-tabs">
          <button v-for="tab in mobTabs" :key="tab.id"
            class="mob-tab" :class="{ active: ui.bottomTab===tab.id }"
            @click="ui.bottomTab=tab.id">
            {{ tab.icon }}
            <span>{{ tab.label }}</span>
          </button>
        </div>

        <!-- 操作行（仅棋盘Tab显示） -->
        <div class="mob-actions" v-if="ui.bottomTab==='board'">
          <!-- 骰子显示 -->
          <div class="mob-dice-row" :style="{ '--dc': G.currentPlayer?.color||'var(--neon-purple)' }">
            <div class="md-die" :class="{ rolling: isRolling }">
              <div class="die-face sm">
                <span v-for="d in dotMap[d1]" :key="d" class="dot" :class="d"></span>
              </div>
            </div>
            <div class="md-die" :class="{ rolling: isRolling }" style="animation-delay:.05s">
              <div class="die-face sm">
                <span v-for="d in dotMap[d2]" :key="d" class="dot" :class="d"></span>
              </div>
            </div>
            <div class="md-sum" v-if="diceTotal>0 && !isRolling">= {{ diceTotal }}点</div>
            <div class="md-hint" v-else-if="isRolling">掷骰中…</div>
          </div>

          <div class="mob-btns">
            <button class="mob-roll-btn" :disabled="!canRoll||isRolling" @click="onRoll"
              :style="{ '--bc': G.currentPlayer?.color||'var(--neon-gold)' }">
              🎲 掷骰
            </button>
            <button class="mob-skill-btn" :disabled="!canSkill"
              :class="{ ready: canSkill }"
              @click="onSkill">
              ⚡<span v-if="(G.currentPlayer?.skillCd||0)>0"> CD{{ G.currentPlayer?.skillCd }}</span>
            </button>
            <button class="mob-shop-btn" :disabled="!isHumanTurn" @click="openShop">🛍</button>
          </div>

          <!-- AI回合 -->
          <div class="mob-ai" v-if="!isHumanTurn && G.state.phase!=='idle'">
            <div class="ai-spinner"></div>
            {{ G.currentPlayer?.name }} 行动中…
          </div>
        </div>
      </div>
    </template>

    <!-- ════ 全局弹窗（桌面+手机共用） ════ -->
    <ModalDialog v-model="modalData" @resolve="onModalResolve" />
    <EventCard v-model="eventData" @close="onEventClose" />
    <ShopPanel :modelValue="showShop" :player="shopPlayer" @update:modelValue="onShopVisible" @buy="onShopBuy" />
    <SettingsPanel v-model="showSettings" />
    <HouseEffect ref="houseRef" />
    <SkillEffect ref="skillFxRef" />

    <!-- 菜单 -->
    <div class="menu-overlay" :class="{ show: showMenu }" @click.self="showMenu=false">
      <div class="menu-box">
        <div class="menu-title">游戏菜单</div>
        <button class="menu-btn" @click="showSettings=true;showMenu=false">⚙️ 设置</button>
        <button class="menu-btn red" @click="onConcede">🏳️ 认输退出</button>
        <button class="menu-btn dim" @click="showMenu=false">✕ 继续</button>
      </div>
    </div>

    <!-- 移动步骤提示浮层 -->
    <Transition name="step-toast">
      <div class="step-toast" v-if="stepToast" :style="{ '--tc': G.currentPlayer?.color }">
        {{ stepToast }}
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useUIStore } from '@/stores/uiStore'
import { CHARS } from '@/data/characters'
import { CHANCE_EVENTS, FATE_EVENTS } from '@/data/events'
import { fmt, fmtShort } from '@/utils/format'
import { sleep, pick } from '@/utils/math'
import { getNarration } from '@/services/ai/narrator'
import type { ShopItem } from '@/data/shop'
import type { Tile, Player } from '@/types/game'
import GameBoard from '@/components/board/GameBoard.vue'
import CharacterAvatar from '@/components/characters/CharacterAvatar.vue'
import SettingsPanel from '@/components/common/SettingsPanel.vue'
import HouseEffect from '@/components/board/HouseEffect.vue'
import SkillEffect from '@/components/common/SkillEffect.vue'
import ModalDialog from '@/components/common/ModalDialog.vue'
import EventCard from '@/components/common/EventCard.vue'
import ShopPanel from '@/components/common/ShopPanel.vue'

const emit = defineEmits<{ end: [] }>()
const G = useGameStore()
const settings = useSettingsStore()
const ui = useUIStore()

// ── 响应式布局检测 ──
const isMobile = ref(window.innerWidth < 900)
function onResize() { isMobile.value = window.innerWidth < 900 }
onMounted(() => window.addEventListener('resize', onResize))
onUnmounted(() => window.removeEventListener('resize', onResize))

// ── 状态 ──
const showMenu = ref(false)
const showSettings = ref(false)
const showShop = ref(false)
const isRolling = ref(false)
const d1 = ref(1); const d2 = ref(1); const diceTotal = ref(0)
const canRoll = ref(false)
const narratorText = ref('')
const logEl = ref<HTMLElement>()
const logElMob = ref<HTMLElement>()
const houseRef = ref<any>()
const skillFxRef = ref<any>()
const modalData = ref<any>(null)
const eventData = ref<any>(null)
const pendingExtraRoll = ref(false)
const selectedTile = ref<Tile|null>(null)
const movingPlayer = ref<Player|null>(null)
const highlightedTile = ref(-1)
const trailTiles = ref<number[]>([])
const stepToast = ref('')

interface LogEntry { round: number; text: string; cls: string }
const logEntries = ref<LogEntry[]>([])

const mobTabs = [
  { id: 'board' as const, icon: '🗺', label: '棋盘' },
  { id: 'players' as const, icon: '👥', label: '玩家' },
  { id: 'log' as const, icon: '📋', label: '日志' },
]

// ── 计算属性 ──
const isHumanTurn = computed(() => G.currentPlayer?.isHuman)
const canAct      = computed(() => isHumanTurn.value && G.state.phase === 'idle')
const canSkill    = computed(() => canAct.value && (G.currentPlayer?.skillCd ?? 1) === 0)
const shopPlayer  = computed(() => isHumanTurn.value ? (G.currentPlayer || null) : null)
const currentAvatarState = computed(() => {
  if (!G.currentPlayer) return 'idle'
  if (movingPlayer.value?.id === G.currentPlayer.id) return 'walk'
  if (canSkill.value) return 'skill'
  return 'idle'
})
const currentSkillName = computed(() => charData(G.currentPlayer?.id||'')?.s1.name || '技能')
const currentSkillDesc = computed(() => charData(G.currentPlayer?.id||'')?.s1.desc || '')

const dotMap: Record<number, string[]> = {
  1:['c'], 2:['tr','bl'], 3:['tr','c','bl'],
  4:['tl','tr','bl','br'], 5:['tl','tr','c','bl','br'],
  6:['tl','tr','ml','mr','bl','br'],
}

function charData(id: string) { return CHARS.find(c => c.id === id) }
function avatarState(p: Player, i: number): 'idle'|'walk'|'skill'|'win'|'lose' {
  if (p.bankrupt) return 'lose'
  if (movingPlayer.value?.id === p.id) return 'walk'
  if (G.state.turn === i && (p.skillCd ?? 1) === 0 && G.state.phase === 'idle') return 'skill'
  return 'idle'
}
function assetPct(p: Player) {
  const max = Math.max(...G.state.players.map(x => G.totalAssets(x)), 1)
  return Math.round(G.totalAssets(p) / max * 100)
}
function tileTypeName(t: string) {
  const m: Record<string,string> = { prop:'地产', start:'起点', jail:'监狱', hangar:'停机坪',
    hospital:'医院', chance:'机缘签', fate:'命运牌', event:'随机事件', tax:'税务所', shop:'商店' }
  return m[t] || t
}

function openShop() {
  if (!isHumanTurn.value) return
  showShop.value = true
}

// ── 日志 ──
function addLog(text: string, cls = '') {
  logEntries.value.push({ round: G.state.round, text, cls })
  if (logEntries.value.length > 300) logEntries.value.shift()
  nextTick(() => {
    if (logEl.value) logEl.value.scrollTop = logEl.value.scrollHeight
    if (logElMob.value) logElMob.value.scrollTop = logElMob.value.scrollHeight
  })
}

function showStep(msg: string) {
  stepToast.value = msg
  setTimeout(() => { stepToast.value = '' }, 2000)
}

async function narrate(event: string, type: any) {
  const text = await getNarration(event, type,
    { round: G.state.round, season: G.state.season, apocalypse: G.state.apocalypse },
    settings.settings.aiProvider, settings.currentApiKey)
  narratorText.value = text
  setTimeout(() => { narratorText.value = '' }, 5000)
}

// ── 回合监听 ──
watch(() => G.state.turn, () => {
  if (isHumanTurn.value && G.state.phase === 'idle') {
    canRoll.value = true
    if (G.currentPlayer && G.currentPlayer.skillCd > 0) G.currentPlayer.skillCd--
    diceTotal.value = 0; d1.value = 1; d2.value = 1
  }
}, { immediate: true })

// ── 掷骰 ──
async function onRoll() {
  if (!canRoll.value || isRolling.value) return
  canRoll.value = false
  G.state.phase = 'rolling'
  diceTotal.value = 0

  // 骰子动画
  isRolling.value = true
  const r1 = Math.floor(Math.random()*6)+1
  const r2 = Math.floor(Math.random()*6)+1

  // 快速随机帧
  for (let i = 0; i < 16; i++) {
    d1.value = Math.floor(Math.random()*6)+1
    d2.value = Math.floor(Math.random()*6)+1
    await sleep(i < 10 ? 60 : i < 14 ? 90 : 120)
  }
  d1.value = r1; d2.value = r2
  isRolling.value = false
  diceTotal.value = r1 + r2
  showStep(`掷出 ${r1}+${r2}=${diceTotal.value} 点！`)

  await sleep(600)
  await doMove(G.state.turn, diceTotal.value)
}

// ── 移动（带步进动画） ──
async function doMove(pi: number, steps: number) {
  G.state.phase = 'moving'
  const p = G.state.players[pi]
  movingPlayer.value = p
  const startPos = p.pos
  const trail: number[] = []

  // 逐格移动动画
  for (let i = 1; i <= steps; i++) {
    const nextPos = (startPos + i) % 40
    highlightedTile.value = nextPos
    trail.push(nextPos)
    trailTiles.value = [...trail]
    p.pos = nextPos
    // 经过起点
    if (nextPos === 0 && i < steps) { p.money += G.state.startBonus }
    await sleep(Math.max(80, 250 - steps * 10))
  }

  // 到达最终格子
  const tileName = G.state.map[p.pos]?.name || ''
  showStep(`落在「${tileName}」`)
  addLog(`${p.name} 掷出 ${steps}，移至格${p.pos}「${tileName}」`)
  narrate(`${p.name}前进了${steps}步落在${tileName}`, 'move')

  await sleep(400)
  movingPlayer.value = null
  setTimeout(() => { highlightedTile.value = -1; trailTiles.value = [] }, 800)
  await resolveLanding(pi)
}

// ── 落地结算 ──
async function resolveLanding(pi: number) {
  const p = G.state.players[pi]
  const tile = G.state.map[p.pos]
  G.state.phase = 'resolving'
  if (!tile) { doNextTurn(); return }

  const shielded = (p as any).shieldThis || (p as any).shieldOn
  if (shielded) { (p as any).shieldThis = false; (p as any).shieldOn = false }

  if (tile.type === 'prop') {
    if (tile.owner === null) {
      if (!p.isHuman) {
        const shouldBuy = p.money >= tile.price * 1.25 || p.money - tile.price > G.state.bankruptLine + 8000
        if (shouldBuy && G.buyProperty(pi, p.pos)) {
          addLog(`🏠 AI ${p.name} 购入「${tile.name}」 ${fmtShort(tile.price)}`, 'imp')
          narrate(`${p.name}购入了${tile.name}`, 'buy')
        } else {
          addLog(`AI ${p.name} 放弃购买「${tile.name}」`)
        }
        doNextTurn(); return
      }
      modalData.value = {
        title: '购置地产', sub: `是否购入「${tile.name}」？`,
        tile, buttons: [['💰 购入 ' + fmtShort(tile.price), 'buy'], ['放弃', 'skip']]
      }; return
    }
    if (tile.owner === pi) {
      if (tile.level < 2) {
        const cost = Math.round(tile.price * 0.6)
        if (!p.isHuman) {
          const shouldUpgrade = p.money >= cost * 2 && tile.rent >= Math.round(tile.price * 0.12)
          if (shouldUpgrade && G.upgradeProperty(pi, p.pos)) {
            addLog(`🏗 AI ${p.name} 升级「${tile.name}」 Lv${tile.level+1}`, 'imp')
          }
          doNextTurn(); return
        }
        modalData.value = {
          title: '升级地产', sub: `花费 ${fmtShort(cost)} 升至 Lv${tile.level + 2}`,
          tile, buttons: [['🏗 升级', 'upgrade'], ['暂不', 'skip']]
        }; return
      }
      addLog(`${p.name}「${tile.name}」已满级 Lv3`, 'imp'); doNextTurn(); return
    }
    // 收租
    if (!shielded) {
      let rent = tile.rent
      if (tile.cursed && tile.curseOwner !== pi) { rent *= 3; addLog(`🔥 诅咒触发！三倍租金`, 'bad'); tile.cursed = false }
      const owner = G.state.players[tile.owner!]
      if ((owner as any).doubleRent) { rent *= 2; (owner as any).doubleRent = false; addLog(`${owner.name} 双倍收租激活！`, 'imp') }
      p.money -= rent; owner.money += rent
      showStep(`支付租金 ${fmt(rent)}`)
      addLog(`${p.name} → ${owner.name} 租金 ${fmt(rent)}`, 'bad')
      narrate(`${p.name}向${owner.name}缴纳了${fmt(rent)}租金`, 'rent')
      if (G.checkBankrupt(pi)) { addLog(`💀 ${p.name} 破产！`, 'bad'); narrate(`${p.name}宣告破产`, 'bankrupt') }
    } else { addLog(`🛡️ ${p.name} 护盾格挡租金！`, 'imp') }
    doNextTurn(); return
  }

  if (tile.type === 'chance') {
    const ev = pick(CHANCE_EVENTS)
    const result = ev.effect(G.state, pi)
    if (result === '__EXTRA_ROLL__') pendingExtraRoll.value = true
    eventData.value = { ...ev, resolvedText: result }
    addLog(`🎲 ${p.name} 抽到机缘：${ev.title}`, 'imp')
    return
  }
  if (tile.type === 'fate') {
    if (shielded) { addLog(`🛡️ ${p.name} 护盾免除命运牌！`, 'imp'); doNextTurn(); return }
    const ev = pick(FATE_EVENTS)
    const result = ev.effect(G.state, pi)
    eventData.value = { ...ev, resolvedText: result }
    addLog(`🔮 ${p.name} 抽到命运：${ev.title}`, 'bad')
    return
  }
  if (tile.type === 'tax') {
    if (!shielded) {
      const tax = Math.round(G.totalAssets(p) * 0.025)
      p.money -= tax
      showStep(`缴税 ${fmt(tax)}`)
      addLog(`💸 ${p.name} 缴税 ${fmt(tax)}`, 'bad')
      if (G.checkBankrupt(pi)) addLog(`💀 ${p.name} 破产！`, 'bad')
    }
  }
  if (tile.type === 'jail' && !shielded) { p.jailTurns = 2; showStep('入狱 2 回合'); addLog(`⛓ ${p.name} 入狱2回合`, 'bad') }
  if (tile.type === 'hospital' && !shielded) { p.hospitalTurns = 2; showStep('住院 2 回合'); addLog(`🏥 ${p.name} 住院2回合`, 'bad') }
  if (tile.type === 'event') { triggerWorldEvent(pi) }
  if (tile.type === 'shop' && isHumanTurn.value) { showShop.value = true; return }
  doNextTurn()
}

function triggerWorldEvent(pi: number) {
  const evts = [
    () => { G.state.players.forEach(p=>{p.money+=1000}); addLog('⚡ 世界事件：全员+¥1000','imp') },
    () => { G.state.players.forEach(p=>{p.money-=1500}); addLog('⚡ 世界事件：经济危机 -¥1500','bad') },
    () => { G.state.map.filter(t=>t.type==='prop'&&t.owner!==null).forEach(t=>{t.rent=Math.round(t.rent*1.1)}); addLog('⚡ 世界事件：租金全体+10%','imp') },
    () => { addLog('⚡ 世界事件：风平浪静','') },
  ]
  pick(evts)()
}

function onModalResolve(val: string) {
  const pi = G.state.turn; const p = G.state.players[pi]
  if (!p?.isHuman) {
    modalData.value = null
    doNextTurn()
    return
  }
  const tile = G.state.map[p.pos]
  modalData.value = null
  if (val === 'buy' && tile && G.buyProperty(pi, p.pos)) {
    addLog(`🏠 ${p.name} 购入「${tile.name}」${fmtShort(tile.price)}`, 'imp')
    narrate(`${p.name}购入了${tile.name}`, 'buy')
  } else if (val === 'upgrade' && tile && G.upgradeProperty(pi, p.pos)) {
    addLog(`🏗 ${p.name} 升级「${tile.name}」Lv${tile.level+1}`, 'imp')
    houseRef.value?.show({ color:p.color, glow:p.glow, level:tile.level-1, x:window.innerWidth/2, y:window.innerHeight/2 })
  }
  doNextTurn()
}

function onEventClose() {
  eventData.value = null
  if (pendingExtraRoll.value) {
    pendingExtraRoll.value = false; G.state.phase='idle'; canRoll.value=true
    addLog('✨ 额外行动！再掷一次','imp'); return
  }
  doNextTurn()
}

function onShopVisible(v: boolean) {
  showShop.value = v
  if (v) return
  const p = G.currentPlayer
  const tile = p ? G.state.map[p.pos] : null
  if (p?.isHuman && G.state.phase === 'resolving' && tile?.type === 'shop' && !pendingExtraRoll.value) {
    doNextTurn()
  }
}

// ── 技能 ──
async function onSkill() {
  if (!canSkill.value) return
  const p = G.currentPlayer; if (!p) return
  const ch = charData(p.id); if (!ch) return
  canRoll.value = false; G.state.phase = 'resolving'
  p.skillCd = ch.s1.cd
  skillFxRef.value?.show({ charId:p.id, color:p.color, glow:p.glow, emoji:p.emoji, skillName:ch.s1.name, skillDesc:ch.s1.desc })
  addLog(`⚡ ${p.name} 释放「${ch.s1.name}」`, 'skill')
  narrate(`${p.name}释放了技能${ch.s1.name}`, 'skill')
  await sleep(800); applySkill(p.id, G.state.turn)
  await sleep(1800); G.state.phase='idle'; canRoll.value=true
}

function applySkill(charId: string, pi: number) {
  const p = G.state.players[pi]; const s = G.state
  switch(charId) {
    case 'sung':   (p as any).bonusMove=3;(p as any).freeRent=true; addLog('暗影领域：本回合移动+3，免租','skill'); break
    case 'dokja':  p.money+=2000; addLog('剧本预知：获得¥2000','skill'); break
    case 'shadow': (p as any).judgmentActive=true; addLog('清算之日：3回合加租惩罚','skill'); break
    case 'kakashi': p.skillCd=0; addLog('写轮摹刻：CD重置','skill'); break
    case 'naruto': pendingExtraRoll.value=true; addLog('影分身术：额外行动！','skill'); break
    case 'haru':   p.jailTurns=0;p.hospitalTurns=0;pendingExtraRoll.value=true; addLog('影替再临：状态清除，再次行动','skill'); break
    case 'sai': {
      const targets=s.players.filter((_,i)=>i!==pi&&!s.players[i].bankrupt)
      if(targets.length){const rich=targets.reduce((a,b)=>G.totalAssets(a)>G.totalAssets(b)?a:b)
        if(rich.props.length){const ti=rich.props.reduce((a,b)=>s.map[a].price>s.map[b].price?a:b);rich.props=rich.props.filter(i=>i!==ti);s.map[ti].owner=null;s.map[ti].level=0;addLog(`认真一击：摧毁${rich.name}「${s.map[ti].name}」`,'skill')}}
    } break
    case 'tsuku': { const targets=s.players.filter((_,i)=>i!==pi&&!s.players[i].bankrupt);if(targets.length){const t=pick(targets);t.jailTurns=Math.max(t.jailTurns,1);addLog(`月读幻境：锁定${t.name}1回合`,'skill')} } break
    case 'kuro':  { const t=s.map[p.pos];if(t&&t.type==='prop'){t.cursed=true;t.curseOwner=pi;addLog(`黑炎封印：「${t.name}」已诅咒`,'skill')} } break
    case 'alice': (p as any).shieldOn=true; addLog('圣盾护体激活！','skill'); break
    default: p.money+=1500; addLog('技能：获得¥1500','skill')
  }
}

function onShopBuy(item: ShopItem) {
  const p = G.currentPlayer; if (!p) return
  if (!p.isHuman) return
  const result = item.effect(G.state, G.state.turn)
  addLog(`🛍 ${p.name} 购买「${item.name}」：${result}`, 'imp')
  if (result==='__EXTRA_ROLL__') { pendingExtraRoll.value=true; showShop.value=false; G.state.phase='idle'; canRoll.value=true }
}

function doNextTurn() {
  showShop.value = false
  modalData.value = null
  canRoll.value = false
  highlightedTile.value = -1
  trailTiles.value = []
  let next = (G.state.turn+1) % G.state.players.length
  let tries = 0
  while (tries < G.state.players.length) {
    const np = G.state.players[next]
    if (np.bankrupt) { next=(next+1)%G.state.players.length; tries++; continue }
    if (np.jailTurns > 0) { np.jailTurns--; addLog(`⛓ ${np.name} 被关押，跳过`,'bad'); next=(next+1)%G.state.players.length; tries++; continue }
    if (np.hospitalTurns > 0) { np.hospitalTurns--; addLog(`🏥 ${np.name} 住院，跳过`,'bad'); next=(next+1)%G.state.players.length; tries++; continue }
    break
  }
  G.nextTurn()
  if (G.currentPlayer && G.currentPlayer.skillCd > 0) G.currentPlayer.skillCd--
  diceTotal.value=0; d1.value=1; d2.value=1
  if (G.alivePlayers.length <= 1 || G.state.players.filter(p=>!p.bankrupt).length <= 1) {
    setTimeout(() => emit('end'), 1500); return
  }
  if (!G.currentPlayer?.isHuman && G.state.phase==='idle') {
    setTimeout(() => runAITurn(), 1000)
  } else if (G.currentPlayer?.isHuman) {
    canRoll.value = true
  }
}

async function runAITurn() {
  const pi = G.state.turn; const p = G.state.players[pi]
  if (!p || p.bankrupt) { doNextTurn(); return }
  if (p.skillCd===0 && Math.random()<0.3) {
    p.skillCd = charData(p.id)?.s1.cd || 5
    skillFxRef.value?.show({ charId:p.id, color:p.color, glow:p.glow, emoji:p.emoji, skillName:charData(p.id)?.s1.name||'技能', skillDesc:charData(p.id)?.s1.desc||'' })
    addLog(`⚡ AI ${p.name} 释放「${charData(p.id)?.s1.name}」`,'skill')
    await sleep(2200)
  }
  const r1=Math.floor(Math.random()*6)+1; const r2=Math.floor(Math.random()*6)+1
  const steps=r1+r2; d1.value=r1; d2.value=r2
  isRolling.value=true; await sleep(1200); isRolling.value=false; diceTotal.value=steps
  addLog(`${p.name} 掷出 ${r1}+${r2}=${steps}`)
  await sleep(300); await doMove(pi, steps)
}

function onTileClick(tile: Tile) { selectedTile.value = tile }
function onConcede() { showMenu.value=false; emit('end') }
</script>

<style scoped>
/* ═══════════════════════════════════
   根布局
═══════════════════════════════════ */
.gs-root {
  width: 100vw; height: 100vh; height: 100dvh;
  display: grid;
  grid-template-columns: 260px 1fr 280px;
  grid-template-rows: 1fr;
  background: var(--paper);
  overflow: hidden;
}
.gs-root.is-mobile {
  grid-template-columns: 1fr;
  grid-template-rows: auto 1fr auto;
}

/* ═══════════════════════════════════
   左栏
═══════════════════════════════════ */
.gs-left {
  display: flex; flex-direction: column;
  border-right: 1px solid var(--border2);
  background: rgba(6,5,13,.95);
  overflow: hidden; gap: 0;
}

.left-header {
  display: flex; align-items: center; gap: 8px;
  padding: 12px 14px 10px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}
.brand-text { font-family: var(--font-d); font-size: 15px; letter-spacing: 3px; color: var(--neon-gold); flex: 1; }
.round-badge { font-family: var(--font-m); font-size: 9px; color: var(--neon-cyan); letter-spacing: 2px; border: 1px solid rgba(0,245,212,.3); padding: 2px 6px; }
.menu-icon-btn { width: 28px; height: 28px; border: 1px solid var(--border2); color: var(--ink2); font-size: 13px; display: flex; align-items: center; justify-content: center; transition: all .2s; }
.menu-icon-btn:hover { border-color: var(--neon-gold); color: var(--neon-gold); }

.section-label { font-family: var(--font-m); font-size: 9px; letter-spacing: 3px; color: var(--ink2); }

/* 玩家列表 */
.players-section { padding: 10px 12px 6px; flex-shrink: 0; }
.player-list { display: flex; flex-direction: column; gap: 5px; margin-top: 6px; }

.pl-card {
  display: flex; align-items: center; gap: 8px;
  padding: 7px 8px; border: 1px solid var(--border);
  background: rgba(255,255,255,.015); position: relative; overflow: hidden;
  transition: all .25s; cursor: default;
}
.pl-card.active { border-color: var(--pc); background: rgba(255,255,255,.04); box-shadow: 0 0 8px var(--pg), inset 2px 0 0 var(--pc); }
.pl-card.bankrupt { opacity: .25; filter: grayscale(.8); }
.plc-glow { position: absolute; left: 0; top: 0; bottom: 0; width: 2px; background: var(--pc); opacity: 0; }
.pl-card.active .plc-glow { opacity: 1; box-shadow: 0 0 6px var(--pg); }
.plc-avatar { flex-shrink: 0; }
.plc-body { flex: 1; min-width: 0; }
.plc-top { display: flex; align-items: center; gap: 4px; margin-bottom: 1px; }
.plc-name { font-family: var(--font-d); font-size: 11px; letter-spacing: 1px; color: var(--pc); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.plc-tag { font-family: var(--font-m); font-size: 8px; padding: 1px 4px; border: 1px solid var(--neon-cyan); color: var(--neon-cyan); }
.plc-tag.ai { border-color: var(--ink3); color: var(--ink3); }
.plc-money { font-family: var(--font-m); font-size: 13px; font-weight: 700; color: var(--neon-gold); margin-bottom: 3px; }
.plc-bar-wrap { height: 2px; background: rgba(255,255,255,.05); margin-bottom: 3px; overflow: hidden; }
.plc-bar { height: 100%; background: var(--pc); box-shadow: 0 0 3px var(--pc); transition: width .6s; }
.plc-props { display: flex; flex-wrap: wrap; gap: 2px; }
.prop-dot { width: 7px; height: 7px; border-radius: 1px; opacity: .8; }
.prop-dot.lv1 { width: 9px; height: 9px; }
.prop-dot.lv2 { width: 11px; height: 11px; box-shadow: 0 0 3px currentColor; }
.plc-pos { font-family: var(--font-m); font-size: 9px; color: var(--ink2); flex-shrink: 0; }

/* 当前玩家条 */
.money-section { padding: 8px 12px; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); flex-shrink: 0; }
.cur-player-strip { display: flex; align-items: center; gap: 10px; padding: 6px 8px; border: 1px solid color-mix(in srgb, var(--pc, var(--neon-gold)) 40%, transparent); margin-top: 6px; background: rgba(255,255,255,.02); }
.cps-info { flex: 1; }
.cps-name { font-family: var(--font-d); font-size: 11px; color: var(--pc, var(--neon-gold)); letter-spacing: 1px; }
.cps-money { font-family: var(--font-m); font-size: 16px; font-weight: 700; color: var(--neon-gold); }

/* 操作区 */
.action-section { padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; flex-shrink: 0; border-bottom: 1px solid var(--border); }

/* 骰子展示 */
.dice-display {
  display: flex; align-items: center; gap: 6px;
  padding: 8px; background: rgba(0,0,0,.3); border: 1px solid var(--border);
}
.dd-die {
  width: 36px; height: 36px; border-radius: 6px;
  background: linear-gradient(135deg, rgba(20,16,40,.95), rgba(10,8,24,.98));
  border: 1.5px solid var(--dc, var(--neon-purple));
  box-shadow: 0 0 10px color-mix(in srgb, var(--dc) 35%, transparent);
  display: flex; align-items: center; justify-content: center;
}
.dd-die.rolling { animation: dieRoll .1s ease-in-out infinite alternate; }
@keyframes dieRoll { from{transform:rotate(-12deg) scale(.92)} to{transform:rotate(12deg) scale(1.08)} }
.dd-plus { font-family: var(--font-m); font-size: 12px; color: var(--ink2); }
.dd-total { display: flex; align-items: baseline; gap: 2px; margin-left: 4px; }
.dt-n { font-family: var(--font-d); font-size: 20px; font-weight: 900; color: var(--dc, var(--neon-gold)); text-shadow: 0 0 10px var(--dc); line-height: 1; animation: popIn .3s cubic-bezier(.175,.885,.32,1.275); }
.dt-l { font-family: var(--font-m); font-size: 9px; color: var(--ink2); }

/* 骰子点位 */
.die-face { width: 76%; height: 76%; display: grid; grid-template-areas: "tl . tr" "ml c mr" "bl . br"; grid-template-columns: 1fr 1fr 1fr; grid-template-rows: 1fr 1fr 1fr; }
.die-face.sm { width: 76%; height: 76%; }
.dot { width: 5px; height: 5px; border-radius: 50%; background: var(--dc, var(--neon-purple)); box-shadow: 0 0 3px var(--dc); align-self: center; justify-self: center; }
.dot.tl{grid-area:tl} .dot.tr{grid-area:tr} .dot.ml{grid-area:ml} .dot.mr{grid-area:mr} .dot.c{grid-area:c} .dot.bl{grid-area:bl} .dot.br{grid-area:br}

/* 主按钮 */
.btn-roll {
  padding: 13px; width: 100%;
  font-family: var(--font-d); font-size: 16px; letter-spacing: 5px;
  color: #0a0810;
  background: linear-gradient(135deg, var(--bc, var(--neon-gold)), color-mix(in srgb, var(--bc, var(--neon-gold)) 55%, #000 45%));
  clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%);
  transition: filter .2s, transform .15s; position: relative; overflow: hidden;
}
.btn-roll:disabled { opacity: .3; cursor: not-allowed; filter: none; transform: none; }
.btn-roll:not(:disabled):hover { filter: brightness(1.18); transform: translateY(-1px); }
.btn-roll:not(:disabled):active { transform: translateY(1px); }
.rolling-text { animation: pulse 1s infinite; }

/* 子操作 */
.sub-actions { display: flex; gap: 6px; }
.btn-skill {
  flex: 1; padding: 9px 6px; border: 1px solid var(--border2);
  font-family: var(--font-m); font-size: 10px; color: var(--ink2); letter-spacing: .5px;
  transition: all .2s; position: relative; white-space: nowrap; overflow: hidden;
}
.btn-skill.ready { border-color: var(--bc, var(--neon-purple)); color: var(--bc, var(--neon-purple)); animation: skillGlow 1.5s ease-in-out infinite alternate; }
@keyframes skillGlow { from{box-shadow:none} to{box-shadow:0 0 10px color-mix(in srgb, var(--bc) 40%, transparent)} }
.btn-skill:disabled { opacity: .25; cursor: not-allowed; }
.btn-shop { padding: 9px 12px; border: 1px solid var(--border2); font-family: var(--font-m); font-size: 11px; color: var(--ink2); transition: all .2s; white-space: nowrap; }
.btn-shop:hover { border-color: var(--neon-gold); color: var(--neon-gold); }
.cd-pip { position: absolute; top: 2px; right: 3px; background: var(--neon-red); color: white; font-size: 7px; padding: 0 3px; border-radius: 2px; }

/* 技能提示 */
.skill-hint { padding: 6px 8px; background: rgba(0,0,0,.25); border: 1px solid var(--border); font-size: 9px; line-height: 1.6; }
.sh-name { color: var(--neon-purple); font-family: var(--font-m); display: block; letter-spacing: 1px; margin-bottom: 2px; }
.sh-desc { color: var(--ink1); display: block; }
.sh-cd { color: var(--neon-red); display: block; margin-top: 2px; }

/* AI提示 */
.ai-turn {
  display: flex; align-items: center; gap: 8px;
  padding: 10px 14px; font-family: var(--font-m); font-size: 10px; color: var(--ink2);
  letter-spacing: 1px; border-top: 1px solid var(--border);
  animation: pulse 1.5s infinite;
}
.ai-spinner {
  width: 12px; height: 12px; border: 2px solid var(--neon-cyan);
  border-top-color: transparent; border-radius: 50%;
  animation: spin .7s linear infinite; flex-shrink: 0;
}

/* ═══════════════════════════════════
   中央棋盘
═══════════════════════════════════ */
.gs-board {
  position: relative; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
  background: radial-gradient(ellipse 80% 80% at 50% 50%, rgba(30,18,60,.6), var(--paper));
  padding-bottom: 92px;
}
.gs-board::after {
  content: '';
  position: absolute;
  inset: 0;
  background: url('/ui-concepts/isekai-board-refresh.png') center / cover no-repeat;
  opacity: .08;
  pointer-events: none;
  mix-blend-mode: screen;
}
.table-command-dock {
  position: absolute;
  left: 50%;
  bottom: 20px;
  z-index: 20;
  transform: translateX(-50%);
  display: grid;
  grid-template-columns: 1.3fr 1fr .85fr;
  gap: 16px;
  width: min(520px, calc(100% - 48px));
  padding: 12px 14px;
  border: 1px solid rgba(240,192,64,.28);
  background:
    radial-gradient(circle at 50% 0%, rgba(58,167,255,.12), transparent 58%),
    rgba(5,8,18,.82);
  box-shadow: 0 18px 42px rgba(0,0,0,.42), inset 0 1px 0 rgba(255,255,255,.08);
  backdrop-filter: blur(14px);
}
.dock-btn {
  min-height: 58px;
  border: 1px solid rgba(240,192,64,.22);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  color: var(--ink0);
  font-family: var(--font-d);
  font-size: 15px;
  letter-spacing: 3px;
  background: rgba(255,255,255,.025);
  transition: transform .2s, filter .2s, border-color .2s;
}
.dock-btn.roll {
  color: #0a0810;
  border-color: transparent;
  background: linear-gradient(135deg, var(--bc, var(--neon-gold)), color-mix(in srgb, var(--bc, var(--neon-gold)) 58%, #0a0810));
  clip-path: polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%);
}
.dock-btn.skill { border-color: rgba(155,92,255,.5); color: #d8c7ff; }
.dock-btn.shop { border-color: rgba(240,192,64,.38); color: #ffe19a; }
.dock-btn:not(:disabled):hover { transform: translateY(-2px); filter: brightness(1.12); }
.dock-btn:disabled { opacity: .35; cursor: not-allowed; }
.dock-ico { font-size: 18px; filter: drop-shadow(0 0 8px currentColor); }
.doom-banner {
  position: absolute; top: 0; left: 0; right: 0;
  padding: 4px; text-align: center;
  font-family: var(--font-m); font-size: 10px; letter-spacing: 6px;
  color: var(--neon-red); background: rgba(239,68,68,.1);
  border-bottom: 1px solid var(--neon-red);
  animation: pulse 1s infinite; z-index: 10;
}

/* ═══════════════════════════════════
   右栏
═══════════════════════════════════ */
.gs-right {
  display: flex; flex-direction: column;
  border-left: 1px solid var(--border2);
  background: rgba(6,5,13,.95);
  overflow: hidden;
}
.right-header { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px 10px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
.hdr-btn { width: 28px; height: 28px; border: 1px solid var(--border2); color: var(--ink2); display: flex; align-items: center; justify-content: center; transition: all .2s; }
.hdr-btn:hover { border-color: var(--neon-cyan); color: var(--neon-cyan); }

/* AI旁白 */
.narrator-box {
  padding: 8px 12px; border-bottom: 1px solid var(--border); flex-shrink: 0;
  background: rgba(0,245,212,.03);
  transition: background .3s;
}
.narrator-box.active { background: rgba(0,245,212,.07); }
.nb-label { font-family: var(--font-m); font-size: 8px; letter-spacing: 3px; color: var(--neon-cyan); display: block; margin-bottom: 3px; }
.nb-text { font-family: var(--font-s); font-size: 11px; font-style: italic; color: var(--ink1); line-height: 1.7; display: block; }

/* 日志 */
.log-scroll { flex: 1; overflow-y: auto; padding: 6px 12px; display: flex; flex-direction: column; }
.log-row { padding: 4px 0; border-bottom: 1px solid rgba(255,255,255,.025); font-size: 11px; color: rgba(255,255,255,.4); line-height: 1.6; animation: fadeIn .3s; }
.log-row .lr-r { font-family: var(--font-m); font-size: 8px; color: rgba(255,255,255,.18); margin-right: 5px; }
.log-row.imp { color: var(--neon-gold); }
.log-row.skill { color: var(--neon-purple); }
.log-row.bad { color: var(--neon-red); }

/* 格子信息框 */
.tile-info-box { border-top: 1px solid var(--border); padding: 8px 12px; flex-shrink: 0; }
.tib-header { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.tib-icon { font-size: 20px; }
.tib-name { font-family: var(--font-d); font-size: 12px; letter-spacing: 1px; color: var(--neon-gold); }
.tib-type { font-size: 9px; color: var(--ink2); font-family: var(--font-m); }
.tib-close { margin-left: auto; color: var(--ink2); font-size: 11px; }
.tib-body { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
.tib-row { display: flex; justify-content: space-between; font-size: 10px; color: var(--ink2); }

/* 图例 */
.legend-box { border-top: 1px solid var(--border); padding: 8px 12px 10px; flex-shrink: 0; }
.legend-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
.legend-item { display: flex; align-items: center; gap: 5px; font-size: 9px; }
.li-dot { width: 8px; height: 8px; border-radius: 2px; flex-shrink: 0; }
.li-count { color: var(--ink2); font-family: var(--font-m); margin-left: auto; }

/* ═══════════════════════════════════
   手机布局
═══════════════════════════════════ */
.mob-hud {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 14px; padding-top: calc(8px + var(--safe-top));
  background: rgba(6,5,13,.95); border-bottom: 1px solid var(--border2);
  flex-shrink: 0; z-index: 50;
}
.mob-turn { display: flex; align-items: center; gap: 5px; flex: 1; }
.mt-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--pc, white); box-shadow: 0 0 5px var(--pc); }
.mob-turn span { font-family: var(--font-d); font-size: 11px; color: var(--pc, white); letter-spacing: 1px; }
.mt-money { font-family: var(--font-m); font-size: 11px; color: var(--neon-gold) !important; margin-left: 4px; }
.mob-round { font-family: var(--font-m); font-size: 9px; color: var(--neon-cyan); letter-spacing: 2px; }
.mob-menu-btn { width: 30px; height: 30px; border: 1px solid var(--border2); color: var(--ink2); display: flex; align-items: center; justify-content: center; }

.mob-board-wrap, .mob-players-wrap, .mob-log-wrap {
  flex: 1; position: relative; overflow: hidden;
  display: none;
}
.mob-board-wrap.active, .mob-players-wrap.active, .mob-log-wrap.active { display: flex; flex-direction: column; }
.mob-scroll { overflow-y: auto; padding: 8px; display: flex; flex-direction: column; gap: 6px; background: var(--paper2); }
.pl-card.mob { }
.mob-log-wrap { background: var(--paper2); }
.narrator-box.mob { flex-shrink: 0; }

.mob-bottom {
  flex-shrink: 0;
  background: rgba(6,5,13,.97); border-top: 1px solid var(--border2);
  padding-bottom: var(--safe-bottom);
}
.mob-tabs { display: flex; border-bottom: 1px solid var(--border); }
.mob-tab {
  flex: 1; padding: 8px 4px; display: flex; flex-direction: column; align-items: center; gap: 2px;
  font-family: var(--font-m); font-size: 8px; color: var(--ink2); letter-spacing: 1px; transition: all .2s;
}
.mob-tab.active { color: var(--neon-cyan); border-top: 2px solid var(--neon-cyan); margin-top: -1px; }
.mob-tab span { font-size: 8px; }

.mob-actions { padding: 8px 12px; display: flex; flex-direction: column; gap: 7px; }

.mob-dice-row {
  display: flex; align-items: center; gap: 7px;
  padding: 6px 8px; background: rgba(0,0,0,.3); border: 1px solid var(--border);
}
.md-die {
  width: 30px; height: 30px; border-radius: 5px;
  background: linear-gradient(135deg, rgba(20,16,40,.95), rgba(10,8,24,.98));
  border: 1.5px solid var(--dc, var(--neon-purple));
  display: flex; align-items: center; justify-content: center;
}
.md-die.rolling { animation: dieRoll .1s ease-in-out infinite alternate; }
.md-sum { font-family: var(--font-m); font-size: 12px; color: var(--dc, var(--neon-gold)); font-weight: 700; animation: popIn .3s; }
.md-hint { font-family: var(--font-m); font-size: 10px; color: var(--ink2); animation: pulse 1s infinite; }

.mob-btns { display: flex; gap: 6px; }
.mob-roll-btn {
  flex: 1; padding: 11px;
  font-family: var(--font-d); font-size: 14px; letter-spacing: 3px; color: #0a0810;
  background: linear-gradient(135deg, var(--bc, var(--neon-gold)), color-mix(in srgb, var(--bc, var(--neon-gold)) 55%, #000));
  clip-path: polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%);
  transition: filter .2s;
}
.mob-roll-btn:disabled { opacity: .3; cursor: not-allowed; }
.mob-roll-btn:not(:disabled):hover { filter: brightness(1.15); }
.mob-skill-btn {
  padding: 11px 14px; border: 1px solid var(--border2); color: var(--ink2);
  font-family: var(--font-m); font-size: 11px; transition: all .2s;
}
.mob-skill-btn.ready { border-color: var(--neon-purple); color: var(--neon-purple); animation: skillGlow 1.5s infinite alternate; }
.mob-skill-btn:disabled { opacity: .25; cursor: not-allowed; }
.mob-shop-btn { padding: 11px 14px; border: 1px solid var(--border2); color: var(--ink2); font-size: 14px; transition: all .2s; }
.mob-shop-btn:hover { border-color: var(--neon-gold); color: var(--neon-gold); }

.mob-ai {
  display: flex; align-items: center; gap: 6px;
  font-family: var(--font-m); font-size: 10px; color: var(--ink2);
  animation: pulse 1.5s infinite;
}

/* ═══════════════════════════════════
   菜单
═══════════════════════════════════ */
.menu-overlay { position: fixed; inset: 0; z-index: 2000; background: rgba(0,0,0,.75); backdrop-filter: blur(12px); display: flex; align-items: center; justify-content: center; opacity: 0; pointer-events: none; transition: opacity .3s; }
.menu-overlay.show { opacity: 1; pointer-events: auto; }
.menu-box { width: min(300px, 88vw); background: linear-gradient(155deg, var(--paper3), var(--paper2)); border: 1px solid var(--border2); padding: 22px; display: flex; flex-direction: column; gap: 8px; animation: popIn .3s; }
.menu-title { font-family: var(--font-d); font-size: 18px; letter-spacing: 4px; color: var(--neon-gold); margin-bottom: 4px; }
.menu-btn { padding: 11px; border: 1px solid var(--border2); text-align: left; font-family: var(--font-m); font-size: 12px; color: var(--ink1); letter-spacing: 1px; transition: all .2s; }
.menu-btn:hover { border-color: var(--neon-gold); color: var(--neon-gold); }
.menu-btn.red:hover { border-color: var(--neon-red); color: var(--neon-red); }
.menu-btn.dim { color: var(--ink2); }

/* 步骤提示 toast */
.step-toast {
  position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
  background: rgba(6,5,13,.92); border: 1px solid var(--tc, var(--neon-cyan));
  box-shadow: 0 0 20px color-mix(in srgb, var(--tc, var(--neon-cyan)) 30%, transparent);
  padding: 12px 28px; z-index: 800; pointer-events: none;
  font-family: var(--font-d); font-size: 18px; letter-spacing: 4px;
  color: var(--tc, var(--neon-cyan));
  text-shadow: 0 0 12px var(--tc, var(--neon-cyan));
}
.step-toast-enter-active { transition: all .3s cubic-bezier(.175,.885,.32,1.275); }
.step-toast-leave-active { transition: all .25s ease; }
.step-toast-enter-from { opacity: 0; transform: translate(-50%, -60%) scale(.85); }
.step-toast-leave-to   { opacity: 0; transform: translate(-50%, -40%) scale(1.05); }
</style>
