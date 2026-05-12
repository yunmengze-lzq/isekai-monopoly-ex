<template>
  <div class="dice-2d-wrap">
    <div
      class="dice-2d"
      :class="{ rolling: isRolling, landed: hasLanded }"
      :style="{ '--pc': playerColor, '--pg': playerGlow }"
    >
      <!-- 点阵面 -->
      <div class="dice-face" :class="`face-${displayValue}`">
        <div v-for="dot in DOT_POSITIONS[displayValue]" :key="dot" class="dot" :class="dot"></div>
      </div>
      <!-- 大数字叠加 -->
      <div class="dice-number" :class="{ pop: hasLanded }">{{ displayValue }}</div>
    </div>

    <!-- 结果文字 -->
    <div class="dice-result" :class="{ show: hasLanded }">
      <span class="dr-label">掷出</span>
      <span class="dr-value">{{ finalValue }}</span>
      <span class="dr-label">点</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { sleep } from '@/utils/math'

const props = defineProps<{
  isRolling: boolean
  finalValue: number
  playerColor: string
  playerGlow: string
}>()

const displayValue = ref(1)
const hasLanded = ref(false)

// 每个点数的点位布局 class
const DOT_POSITIONS: Record<number, string[]> = {
  1: ['center'],
  2: ['top-right', 'bot-left'],
  3: ['top-right', 'center', 'bot-left'],
  4: ['top-left', 'top-right', 'bot-left', 'bot-right'],
  5: ['top-left', 'top-right', 'center', 'bot-left', 'bot-right'],
  6: ['top-left', 'top-right', 'mid-left', 'mid-right', 'bot-left', 'bot-right'],
}

watch(() => props.isRolling, async (rolling) => {
  if (!rolling) return
  hasLanded.value = false
  // 快速随机翻转动画
  const frames = 18
  for (let i = 0; i < frames; i++) {
    displayValue.value = Math.floor(Math.random() * 6) + 1
    await sleep(i < 10 ? 60 : i < 15 ? 100 : 140)
  }
  // 定格到最终值
  displayValue.value = props.finalValue
  hasLanded.value = true
})
</script>

<style scoped>
.dice-2d-wrap {
  display: flex; flex-direction: column; align-items: center; gap: 12px;
}

.dice-2d {
  width: 80px; height: 80px;
  border-radius: 16px;
  background: linear-gradient(135deg, rgba(26,24,48,.95), rgba(18,16,36,.98));
  border: 2px solid var(--pc, var(--neon-cyan));
  box-shadow: 0 0 20px var(--pg, rgba(0,245,212,.3)), inset 0 0 20px rgba(0,0,0,.5);
  position: relative; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
  transition: box-shadow .2s;
}

.dice-2d.rolling {
  animation: diceRoll .12s ease infinite alternate;
}
.dice-2d.landed {
  box-shadow: 0 0 40px var(--pg), 0 0 8px var(--pc);
  animation: diceLand .4s cubic-bezier(.175,.885,.32,1.275);
}

@keyframes diceRoll {
  from { transform: rotate(-8deg) scale(0.97); }
  to   { transform: rotate(8deg)  scale(1.03); }
}
@keyframes diceLand {
  0%   { transform: scale(1.25) rotate(5deg); }
  60%  { transform: scale(.93) rotate(-2deg); }
  100% { transform: scale(1) rotate(0); }
}

/* 点阵 */
.dice-face {
  position: absolute; inset: 10px;
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  grid-template-rows: 1fr 1fr 1fr;
  grid-template-areas:
    "tl . tr"
    "ml c mr"
    "bl . br";
}

.dot {
  width: 10px; height: 10px; border-radius: 50%;
  background: var(--pc, var(--neon-cyan));
  box-shadow: 0 0 4px var(--pc);
  align-self: center; justify-self: center;
  transition: background .1s;
}

.dot.top-left    { grid-area: tl; }
.dot.top-right   { grid-area: tr; }
.dot.mid-left    { grid-area: ml; }
.dot.center      { grid-area: c; }
.dot.mid-right   { grid-area: mr; }
.dot.bot-left    { grid-area: bl; }
.dot.bot-right   { grid-area: br; }

/* 大数字叠加 */
.dice-number {
  position: absolute; inset: 0;
  display: flex; align-items: center; justify-content: center;
  font-family: var(--font-m); font-size: 38px; font-weight: 700;
  color: var(--pc, var(--neon-cyan));
  text-shadow: 0 0 20px var(--pg);
  opacity: 0; transition: opacity .15s;
  pointer-events: none;
}
.dice-number.pop {
  opacity: .85;
  animation: numPop .4s cubic-bezier(.175,.885,.32,1.275);
}
@keyframes numPop {
  0%   { opacity: 0; transform: scale(2); }
  100% { opacity: .85; transform: scale(1); }
}

/* 结果文字 */
.dice-result {
  display: flex; align-items: baseline; gap: 4px;
  opacity: 0; transition: opacity .3s;
}
.dice-result.show { opacity: 1; }
.dr-label { font-family: var(--font-m); font-size: 10px; color: var(--ink2); letter-spacing: 1px; }
.dr-value {
  font-family: var(--font-d); font-size: 28px; font-weight: 900;
  color: var(--pc, var(--neon-gold));
  text-shadow: 0 0 16px var(--pg);
  line-height: 1;
}
</style>
