<template>
  <div class="home-screen">
    <!-- 星空背景 -->
    <div class="stars" ref="starsEl"></div>

    <div class="home-body">
      <div class="studio-stamp">ISEKAI GAME STUDIOS · EX</div>

      <div class="title-block">
        <span class="title-cn">大富翁·异世界乱斗</span>
        <div class="title-rule"></div>
        <span class="title-en">ISEKAI MONOPOLY BRAWL EX</span>
      </div>

      <!-- 走马灯角色预览 -->
      <div class="parade">
        <div class="parade-track">
          <div v-for="c in paradeChars" :key="c.id + '-p'" class="p-card">
            <CharacterAvatar
              :characterId="c.id" :color="c.color" :glow="c.glow"
              :emoji="c.emoji" state="idle" :size="40"
            />
            <span class="p-name">{{ c.name }}</span>
          </div>
        </div>
      </div>

      <div class="home-actions">
        <button class="btn-primary" @click="$emit('start')">开 始 乱 斗</button>
        <button class="btn-room" @click="$emit('createRoom')">创 建 房 间</button>
        <button class="btn-secondary" @click="showSettings = true">⚙️ 设 置</button>
      </div>

      <!-- 版本信息 -->
      <div class="home-footer">
        <span>v2.0 · Vue 3 · 手机端优先</span>
      </div>
    </div>

    <SettingsPanel v-model="showSettings" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { CHARS } from '@/data/characters'
import CharacterAvatar from '@/components/characters/CharacterAvatar.vue'
import SettingsPanel from '@/components/common/SettingsPanel.vue'

defineEmits<{ start: []; createRoom: [] }>()

const showSettings = ref(false)
const starsEl = ref<HTMLElement>()

// 走马灯：重复角色列表
const paradeChars = [...CHARS, ...CHARS]

onMounted(() => {
  if (!starsEl.value) return
  for (let i = 0; i < 80; i++) {
    const s = document.createElement('div')
    s.className = 'star'
    const size = Math.random() * 3 + 1
    s.style.cssText = `
      width:${size}px;height:${size}px;
      left:${Math.random()*100}%;top:${Math.random()*100}%;
      --sd:${2+Math.random()*4}s;--ss:${Math.random()*4}s;
    `
    starsEl.value.appendChild(s)
  }
})
</script>

<style scoped>
.home-screen {
  position: relative; width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center;
  background: radial-gradient(ellipse 110% 80% at 50% 25%, #18082e 0%, #0c0818 45%, var(--paper) 100%);
  overflow: hidden;
}

.stars { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
:deep(.star) {
  position: absolute; border-radius: 50%;
  background: white;
  animation: starPulse var(--sd, 3s) var(--ss, 0s) infinite ease-in-out;
}
@keyframes starPulse {
  0%,100% { opacity: .06; transform: scale(1); }
  50%      { opacity: 1;   transform: scale(1.8); }
}

.home-body {
  position: relative; z-index: 2;
  display: flex; flex-direction: column; align-items: center;
  gap: 24px; padding: 24px 20px; width: 100%; max-width: 480px;
}

.studio-stamp {
  font-family: var(--font-m); font-size: 9px; letter-spacing: 5px;
  color: var(--neon-cyan); border: 1px solid rgba(0,245,212,.25);
  padding: 4px 16px; opacity: .7;
}

.title-block { text-align: center; }
.title-cn {
  display: block; font-family: var(--font-d); font-weight: 900;
  font-size: clamp(32px, 9vw, 60px); letter-spacing: 8px;
  background: linear-gradient(135deg, var(--neon-gold) 0%, #fffbe0 40%, #e8900a 90%);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 0 24px rgba(240,192,64,.5));
  animation: float 5s ease-in-out infinite;
}
.title-rule {
  width: 260px; height: 1px; margin: 10px auto;
  background: linear-gradient(90deg, transparent, var(--neon-gold), var(--neon-red), var(--neon-gold), transparent);
}
.title-en {
  display: block; font-family: var(--font-u); font-size: 10px;
  letter-spacing: 6px; color: var(--neon-purple); text-transform: uppercase;
}

/* 走马灯 */
.parade {
  overflow: hidden; width: 100%;
  -webkit-mask: linear-gradient(90deg, transparent, #fff 12%, #fff 88%, transparent);
}
.parade-track {
  display: flex; gap: 8px;
  animation: paradeScroll 24s linear infinite;
  width: max-content;
}
@keyframes paradeScroll {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}
.p-card {
  flex-shrink: 0; width: 64px;
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  padding: 8px 4px;
  border: 1px solid var(--border2); background: rgba(255,255,255,.02);
}
.p-name { font-size: 8px; color: var(--ink2); text-align: center; font-family: var(--font-d); }

/* 按钮 */
.home-actions { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%; }

.btn-primary {
  padding: 16px 0; width: min(320px, 100%);
  font-family: var(--font-d); font-size: 20px; letter-spacing: 10px;
  color: #0a0810;
  background: linear-gradient(135deg, var(--neon-gold), #d07800);
  clip-path: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
  position: relative; overflow: hidden;
  transition: filter .25s, transform .2s;
}
.btn-primary::before {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.25), transparent);
  transform: translateX(-100%); transition: transform .5s;
}
.btn-primary:hover { filter: brightness(1.15); transform: translateY(-2px); }
.btn-primary:hover::before { transform: translateX(100%); }
.btn-primary:active { transform: translateY(0); }

.btn-secondary {
  padding: 10px 32px;
  border: 1px solid var(--border2); color: var(--ink2);
  font-family: var(--font-u); font-size: 13px; letter-spacing: 4px;
  transition: all .2s;
}
.btn-room {
  padding: 12px 0; width: min(320px, 100%);
  border: 1px solid rgba(0,245,212,.38); color: var(--neon-cyan);
  font-family: var(--font-d); font-size: 15px; letter-spacing: 8px;
  background: linear-gradient(90deg, rgba(0,245,212,.08), rgba(58,167,255,.03));
  transition: all .2s;
}
.btn-room:hover { border-color: var(--neon-gold); color: var(--neon-gold); transform: translateY(-1px); }
.btn-secondary:hover { border-color: var(--neon-cyan); color: var(--neon-cyan); }

.home-footer { font-family: var(--font-m); font-size: 9px; color: var(--ink3); letter-spacing: 2px; }
</style>
