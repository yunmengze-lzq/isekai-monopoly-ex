<template>
  <Teleport to="body">
    <div v-if="visible" class="house-fx-overlay" @animationend="onEnd">
      <div class="house-fx-wrap" :style="{ '--hc': color, '--hg': glow, left: x + 'px', top: y + 'px' }">
        <!-- 等级对应不同房子 -->
        <div class="house-icon" :class="`level-${level}`">
          <svg v-if="level === 0" viewBox="0 0 40 40" width="40" height="40">
            <!-- 小屋 -->
            <polygon points="20,4 36,18 4,18" :fill="color" opacity=".9"/>
            <rect x="8" y="18" width="24" height="18" :fill="color" opacity=".7"/>
            <rect x="15" y="24" width="10" height="12" fill="rgba(0,0,0,.5)"/>
            <rect x="17" y="18" width="6" height="2" fill="rgba(255,255,255,.3)"/>
          </svg>
          <svg v-else-if="level === 1" viewBox="0 0 40 40" width="40" height="40">
            <!-- 别墅 -->
            <polygon points="20,2 38,16 2,16" :fill="color" opacity=".9"/>
            <rect x="4" y="16" width="32" height="16" :fill="color" opacity=".75"/>
            <rect x="8" y="20" width="8" height="12" fill="rgba(0,0,0,.4)"/>
            <rect x="24" y="20" width="8" height="12" fill="rgba(0,0,0,.4)"/>
            <!-- 小屋顶 -->
            <polygon points="20,8 30,16 10,16" :fill="color"/>
            <rect x="14" y="8" width="12" height="8" :fill="color" opacity=".6"/>
          </svg>
          <svg v-else viewBox="0 0 40 40" width="40" height="40">
            <!-- 大厦 -->
            <rect x="10" y="6" width="20" height="30" :fill="color" opacity=".8"/>
            <rect x="14" y="2" width="12" height="8" :fill="color" opacity=".9"/>
            <!-- 窗户 -->
            <rect x="13" y="10" width="5" height="4" fill="rgba(255,255,200,.6)"/>
            <rect x="22" y="10" width="5" height="4" fill="rgba(255,255,200,.6)"/>
            <rect x="13" y="18" width="5" height="4" fill="rgba(255,255,200,.6)"/>
            <rect x="22" y="18" width="5" height="4" fill="rgba(255,255,200,.6)"/>
            <rect x="13" y="26" width="5" height="4" fill="rgba(255,255,200,.6)"/>
            <rect x="22" y="26" width="5" height="4" fill="rgba(255,255,200,.6)"/>
            <!-- 天线 -->
            <line x1="20" y1="2" x2="20" y2="-4" :stroke="color" stroke-width="1.5"/>
            <circle cx="20" cy="-4" r="2" :fill="color"/>
          </svg>
        </div>

        <!-- 粒子 -->
        <div v-for="i in 8" :key="i" class="particle" :style="particleStyle(i)"></div>

        <!-- 提升文字 -->
        <div class="house-label">
          {{ level === 0 ? '建屋！' : level === 1 ? '升级！' : '最高级！' }}
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const visible = ref(false)
const color = ref('#8b5cf6')
const glow  = ref('rgba(139,92,246,.5)')
const level = ref(0)
const x = ref(0)
const y = ref(0)

function show(opts: { color: string; glow: string; level: number; x: number; y: number }) {
  color.value = opts.color
  glow.value  = opts.glow
  level.value = opts.level
  x.value = opts.x
  y.value = opts.y
  visible.value = true
}

function onEnd() { visible.value = false }

function particleStyle(i: number) {
  const angle = (i / 8) * 360
  const dist  = 40 + Math.random() * 30
  return {
    '--angle': angle + 'deg',
    '--dist': dist + 'px',
    background: color.value,
    boxShadow: `0 0 4px ${color.value}`,
  }
}

defineExpose({ show })
</script>

<style scoped>
.house-fx-overlay {
  position: fixed; inset: 0; z-index: 5000; pointer-events: none;
}
.house-fx-wrap {
  position: absolute;
  transform: translate(-50%, -50%);
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  animation: housePopIn .6s cubic-bezier(.175,.885,.32,1.275) forwards;
}
@keyframes housePopIn {
  0%   { opacity: 0; transform: translate(-50%, -50%) scale(0) rotate(-20deg); }
  70%  { transform: translate(-50%, -70%) scale(1.15) rotate(5deg); opacity: 1; }
  100% { transform: translate(-50%, -80%) scale(1) rotate(0); opacity: 0; }
}

.house-icon {
  filter: drop-shadow(0 0 12px var(--hc)) drop-shadow(0 0 24px var(--hg));
}
.level-2 .house-icon svg { animation: towerGlow .3s ease-in-out infinite alternate; }
@keyframes towerGlow {
  from { filter: drop-shadow(0 0 8px var(--hc)); }
  to   { filter: drop-shadow(0 0 20px var(--hc)) drop-shadow(0 0 40px var(--hg)); }
}

.house-label {
  font-family: var(--font-d); font-size: 14px; letter-spacing: 3px;
  color: var(--hc); text-shadow: 0 0 12px var(--hg);
  white-space: nowrap;
}

/* 粒子 */
.particle {
  position: absolute; top: 50%; left: 50%;
  width: 6px; height: 6px; border-radius: 50%;
  animation: particleFly .7s ease-out forwards;
}
@keyframes particleFly {
  0%   { transform: translate(-50%,-50%) rotate(var(--angle)) translateX(0) scale(1); opacity: 1; }
  100% { transform: translate(-50%,-50%) rotate(var(--angle)) translateX(var(--dist)) scale(0); opacity: 0; }
}
</style>
