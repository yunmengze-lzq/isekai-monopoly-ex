<template>
  <Teleport to="body">
    <div class="settings-overlay" :class="{ show: modelValue }" @click.self="$emit('update:modelValue', false)">
      <div class="settings-panel">
        <div class="sp-header">
          <span class="sp-title">⚙️ 游戏设置</span>
          <button class="sp-close" @click="$emit('update:modelValue', false)">✕</button>
        </div>

        <div class="sp-body">
          <!-- AI功能 -->
          <section class="sp-section">
            <div class="sp-section-title">🤖 AI 功能</div>

            <div class="sp-row">
              <span class="sp-label">供应商</span>
              <div class="sp-pills">
                <button
                  v-for="p in providers" :key="p.key"
                  class="sp-pill" :class="{ on: settings.settings.aiProvider === p.key }"
                  @click="settings.update('aiProvider', p.key)"
                >{{ p.name }}</button>
              </div>
            </div>

            <template v-if="settings.settings.aiProvider !== 'disabled'">
              <div class="sp-row col">
                <span class="sp-label">API Key</span>
                <div class="sp-key-row">
                  <input
                    class="sp-input"
                    type="password"
                    :placeholder="keyPlaceholder"
                    :value="settings.settings.apiKeys[settings.settings.aiProvider]"
                    @input="onKeyInput"
                  >
                  <button class="sp-test-btn" @click="testKey">测试</button>
                  <div class="sp-led" :class="{ on: keyValid }"></div>
                </div>
              </div>
              <div class="sp-row">
                <label class="sp-toggle-row">
                  <span class="sp-label">AI 旁白</span>
                  <div class="sp-toggle" :class="{ on: settings.settings.aiNarration }"
                    @click="settings.update('aiNarration', !settings.settings.aiNarration)">
                    <div class="sp-toggle-knob"></div>
                  </div>
                </label>
              </div>
            </template>
          </section>

          <!-- 骰子效果 -->
          <section class="sp-section">
            <div class="sp-section-title">🎲 骰子效果</div>
            <div class="sp-row">
              <div class="sp-dice-options">
                <button class="sp-dice-opt" :class="{ on: settings.settings.diceMode === '2d' }"
                  @click="settings.update('diceMode', '2d')">
                  <div class="dice-preview-2d">6</div>
                  <span>2D 动效</span>
                  <small>手机推荐</small>
                </button>
                <button class="sp-dice-opt" :class="{ on: settings.settings.diceMode === '3d' }"
                  @click="settings.update('diceMode', '3d')">
                  <div class="dice-preview-3d">⚄</div>
                  <span>3D 立体</span>
                  <small>性能要求高</small>
                </button>
              </div>
            </div>
          </section>

          <!-- 棋盘主题 -->
          <section class="sp-section">
            <div class="sp-section-title">🗺️ 棋盘主题</div>
            <div class="sp-theme-grid">
              <button
                v-for="t in boardThemes" :key="t.id"
                class="sp-theme-card" :class="{ on: settings.settings.boardTheme === t.id }"
                @click="settings.update('boardTheme', t.id)"
              >
                <span class="sp-theme-emoji">{{ t.emoji }}</span>
                <span class="sp-theme-name">{{ t.name }}</span>
                <span class="sp-theme-desc">{{ t.desc }}</span>
              </button>
            </div>
          </section>

          <!-- 其他 -->
          <section class="sp-section">
            <div class="sp-section-title">🔧 其他</div>
            <div class="sp-row">
              <label class="sp-toggle-row">
                <span class="sp-label">🔊 音效</span>
                <div class="sp-toggle" :class="{ on: settings.settings.soundEnabled }"
                  @click="settings.update('soundEnabled', !settings.settings.soundEnabled)">
                  <div class="sp-toggle-knob"></div>
                </div>
              </label>
            </div>
            <div class="sp-row">
              <label class="sp-toggle-row">
                <span class="sp-label">💫 特效</span>
                <div class="sp-toggle" :class="{ on: settings.settings.fxEnabled }"
                  @click="settings.update('fxEnabled', !settings.settings.fxEnabled)">
                  <div class="sp-toggle-knob"></div>
                </div>
              </label>
            </div>
            <div class="sp-row">
              <label class="sp-toggle-row">
                <span class="sp-label">📱 省电模式</span>
                <div class="sp-toggle" :class="{ on: settings.settings.performanceMode }"
                  @click="settings.update('performanceMode', !settings.settings.performanceMode)">
                  <div class="sp-toggle-knob"></div>
                </div>
              </label>
            </div>
          </section>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useSettingsStore } from '@/stores/settingsStore'
import { BOARD_THEMES } from '@/data/maps'

defineProps<{ modelValue: boolean }>()
defineEmits<{ 'update:modelValue': [v: boolean] }>()

const settings = useSettingsStore()
const keyValid = ref(false)
const boardThemes = BOARD_THEMES

const providers = [
  { key: 'disabled' as const, name: '关闭' },
  { key: 'minimax'  as const, name: 'MiniMax' },
  { key: 'claude'   as const, name: 'Claude' },
  { key: 'openai'   as const, name: 'OpenAI' },
]

const keyPlaceholder = computed(() => {
  const p = settings.settings.aiProvider
  if (p === 'minimax') return 'sk-cp-...'
  if (p === 'claude') return 'sk-ant-...'
  if (p === 'openai') return 'sk-...'
  return ''
})

function onKeyInput(e: Event) {
  const val = (e.target as HTMLInputElement).value
  settings.setApiKey(settings.settings.aiProvider, val)
  keyValid.value = false
}

async function testKey() {
  keyValid.value = false
  const key = settings.currentApiKey
  if (!key) return
  try {
    // 简单验证——Claude API测试
    if (settings.settings.aiProvider === 'claude') {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: 'claude-haiku-4-5-20251001', max_tokens: 5, messages: [{ role: 'user', content: 'hi' }] })
      })
      keyValid.value = r.ok
    } else {
      keyValid.value = key.length > 10
    }
  } catch {
    keyValid.value = false
  }
}
</script>

<style scoped>
.settings-overlay {
  position: fixed; inset: 0; z-index: 2000;
  background: rgba(0,0,0,.7); backdrop-filter: blur(12px);
  display: flex; align-items: flex-end; justify-content: center;
  opacity: 0; pointer-events: none;
  transition: opacity .3s;
}
.settings-overlay.show { opacity: 1; pointer-events: auto; }

.settings-panel {
  width: min(520px, 100vw);
  max-height: 88vh;
  background: linear-gradient(160deg, var(--paper3), var(--paper2));
  border: 1px solid var(--border2);
  border-bottom: none;
  border-radius: 16px 16px 0 0;
  display: flex; flex-direction: column;
  transform: translateY(100%);
  transition: transform .35s cubic-bezier(.32, 1.2, .45, 1);
  padding-bottom: var(--safe-bottom);
}
.settings-overlay.show .settings-panel { transform: translateY(0); }

.sp-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 18px 20px 14px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}
.sp-title { font-family: var(--font-d); font-size: 18px; letter-spacing: 4px; color: var(--neon-gold); }
.sp-close {
  width: 32px; height: 32px; border-radius: 50%;
  background: rgba(255,255,255,.06);
  color: var(--ink2); font-size: 14px;
  display: flex; align-items: center; justify-content: center;
  transition: all .2s;
}
.sp-close:hover { background: rgba(255,255,255,.12); color: var(--ink0); }

.sp-body { overflow-y: auto; padding: 16px 20px; flex: 1; }

.sp-section { margin-bottom: 22px; }
.sp-section-title {
  font-family: var(--font-m); font-size: 10px; letter-spacing: 3px;
  color: var(--ink2); margin-bottom: 12px; padding-bottom: 6px;
  border-bottom: 1px solid var(--border);
}

.sp-row { margin-bottom: 12px; }
.sp-row.col { flex-direction: column; gap: 6px; }
.sp-label { font-family: var(--font-m); font-size: 11px; color: var(--ink1); letter-spacing: 1px; }

.sp-pills { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 6px; }
.sp-pill {
  padding: 5px 12px; border: 1px solid var(--border2);
  font-family: var(--font-m); font-size: 10px; color: var(--ink2);
  border-radius: 4px; transition: all .2s;
}
.sp-pill.on { border-color: var(--neon-cyan); color: var(--neon-cyan); background: rgba(0,245,212,.08); }
.sp-pill:hover:not(.on) { border-color: rgba(255,255,255,.3); color: var(--ink0); }

.sp-key-row { display: flex; gap: 8px; align-items: center; margin-top: 6px; }
.sp-input {
  flex: 1; background: rgba(0,0,0,.3); border: 1px solid var(--border2);
  padding: 8px 12px; font-family: var(--font-m); font-size: 11px;
  color: var(--neon-cyan); border-radius: 4px; outline: none;
  transition: border-color .2s;
}
.sp-input:focus { border-color: var(--neon-cyan); }
.sp-test-btn {
  padding: 8px 14px; border: 1px solid var(--border2);
  font-family: var(--font-m); font-size: 10px; color: var(--ink2);
  border-radius: 4px; transition: all .2s; white-space: nowrap;
}
.sp-test-btn:hover { border-color: var(--neon-gold); color: var(--neon-gold); }
.sp-led {
  width: 8px; height: 8px; border-radius: 50%;
  background: rgba(255,255,255,.12); flex-shrink: 0;
  transition: all .3s;
}
.sp-led.on { background: var(--neon-green); box-shadow: 0 0 8px var(--neon-green); }

/* 骰子选项 */
.sp-dice-options { display: flex; gap: 12px; }
.sp-dice-opt {
  flex: 1; padding: 14px 10px; border: 1px solid var(--border2);
  display: flex; flex-direction: column; align-items: center; gap: 6px;
  border-radius: 8px; transition: all .2s;
}
.sp-dice-opt.on { border-color: var(--neon-gold); background: rgba(240,192,64,.06); }
.sp-dice-opt span { font-size: 12px; color: var(--ink1); }
.sp-dice-opt small { font-family: var(--font-m); font-size: 9px; color: var(--ink2); }
.dice-preview-2d {
  width: 40px; height: 40px; border-radius: 8px;
  background: linear-gradient(135deg, #1a1830, #2a2550);
  border: 2px solid var(--neon-cyan);
  display: flex; align-items: center; justify-content: center;
  font-family: var(--font-m); font-size: 22px; font-weight: 700;
  color: var(--neon-cyan);
}
.dice-preview-3d {
  width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;
  font-size: 32px;
}

/* 棋盘主题网格 */
.sp-theme-grid {
  display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px;
}
.sp-theme-card {
  padding: 10px 12px; border: 1px solid var(--border2);
  display: flex; flex-direction: column; gap: 2px;
  border-radius: 8px; text-align: left; transition: all .2s;
}
.sp-theme-card.on { border-color: var(--neon-gold); background: rgba(240,192,64,.06); }
.sp-theme-card:hover:not(.on) { border-color: rgba(255,255,255,.25); }
.sp-theme-emoji { font-size: 20px; margin-bottom: 2px; }
.sp-theme-name { font-family: var(--font-d); font-size: 12px; color: var(--ink0); letter-spacing: 1px; }
.sp-theme-desc { font-size: 9px; color: var(--ink2); font-family: var(--font-m); }

/* 切换开关 */
.sp-toggle-row { display: flex; align-items: center; justify-content: space-between; cursor: pointer; }
.sp-toggle {
  width: 40px; height: 22px; border-radius: 11px;
  background: rgba(255,255,255,.1); border: 1px solid var(--border2);
  position: relative; transition: all .25s; flex-shrink: 0;
}
.sp-toggle.on { background: rgba(0,245,212,.2); border-color: var(--neon-cyan); }
.sp-toggle-knob {
  position: absolute; top: 2px; left: 2px;
  width: 16px; height: 16px; border-radius: 50%;
  background: var(--ink2); transition: all .25s;
}
.sp-toggle.on .sp-toggle-knob { transform: translateX(18px); background: var(--neon-cyan); }
</style>
