<template>
  <div class="dice-3d-wrap">
    <div class="dice-scene">
      <div
        class="dice-cube"
        :class="{ rolling: isRolling, landed: hasLanded }"
        :style="[cubeTransform, { '--pc': playerColor, '--pg': playerGlow }]"
      >
        <div v-for="face in faces" :key="face.n" class="cube-face" :class="face.cls">
          <div class="face-dots" :class="`f${face.n}`">
            <div v-for="d in DOT_LAYOUTS[face.n]" :key="d" class="dot" :class="d"></div>
          </div>
        </div>
      </div>
    </div>
    <div class="dice-result" :class="{ show: hasLanded }">
      <span class="dr-label">掷出</span>
      <span class="dr-value">{{ finalValue }}</span>
      <span class="dr-label">点</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { sleep } from '@/utils/math'

const props = defineProps<{
  isRolling: boolean
  finalValue: number
  playerColor: string
  playerGlow: string
}>()

const faces = [
  { n: 1, cls: 'face-front' },
  { n: 6, cls: 'face-back' },
  { n: 2, cls: 'face-right' },
  { n: 5, cls: 'face-left' },
  { n: 3, cls: 'face-top' },
  { n: 4, cls: 'face-bottom' },
]

// 让指定面朝前的旋转角度映射
const FACE_ROTATIONS: Record<number, { x: number; y: number }> = {
  1: { x: 0,   y: 0 },
  2: { x: 0,   y: -90 },
  3: { x: -90, y: 0 },
  4: { x: 90,  y: 0 },
  5: { x: 0,   y: 90 },
  6: { x: 0,   y: 180 },
}

const DOT_LAYOUTS: Record<number, string[]> = {
  1: ['center'],
  2: ['top-right', 'bot-left'],
  3: ['top-right', 'center', 'bot-left'],
  4: ['top-left', 'top-right', 'bot-left', 'bot-right'],
  5: ['top-left', 'top-right', 'center', 'bot-left', 'bot-right'],
  6: ['top-left', 'top-right', 'mid-left', 'mid-right', 'bot-left', 'bot-right'],
}

const rotX = ref(0)
const rotY = ref(0)
const hasLanded = ref(false)

const cubeTransform = computed(() => ({
  transform: `rotateX(${rotX.value}deg) rotateY(${rotY.value}deg)`
}))

watch(() => props.isRolling, async (rolling) => {
  if (!rolling) return
  hasLanded.value = false
  // 快速随机旋转
  const frames = 20
  for (let i = 0; i < frames; i++) {
    rotX.value += Math.random() > 0.5 ? 90 : -90
    rotY.value += Math.random() > 0.5 ? 90 : -90
    await sleep(i < 12 ? 55 : i < 17 ? 90 : 130)
  }
  // 定格：先对齐到360的倍数，再加上最终面的偏移
  const fr = FACE_ROTATIONS[props.finalValue]
  rotX.value = Math.round(rotX.value / 360) * 360 + fr.x
  rotY.value = Math.round(rotY.value / 360) * 360 + fr.y
  await sleep(200)
  hasLanded.value = true
})
</script>

<style scoped>
.dice-3d-wrap {
  display: flex; flex-direction: column; align-items: center; gap: 14px;
}

.dice-scene {
  width: 80px; height: 80px;
  perspective: 300px;
  perspective-origin: 50% 40%;
}

.dice-cube {
  width: 80px; height: 80px;
  position: relative; transform-style: preserve-3d;
  transition: transform .18s ease;
}
.dice-cube.landed { transition: transform .4s cubic-bezier(.2,.8,.3,1.1); }
.dice-cube.rolling { transition: transform .1s linear; }

.cube-face {
  position: absolute; inset: 0;
  background: linear-gradient(135deg, rgba(22,18,44,.96), rgba(14,12,24,.98));
  border: 1.5px solid var(--pc, var(--neon-cyan));
  box-shadow: inset 0 0 12px rgba(0,0,0,.6), 0 0 8px var(--pg, rgba(0,245,212,.2));
  border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  backface-visibility: hidden;
}

.face-front  { transform: rotateY(0deg)   translateZ(40px); }
.face-back   { transform: rotateY(180deg) translateZ(40px); }
.face-right  { transform: rotateY(90deg)  translateZ(40px); }
.face-left   { transform: rotateY(-90deg) translateZ(40px); }
.face-top    { transform: rotateX(90deg)  translateZ(40px); }
.face-bottom { transform: rotateX(-90deg) translateZ(40px); }

.face-dots {
  width: 56px; height: 56px;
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
  box-shadow: 0 0 6px var(--pc);
  align-self: center; justify-self: center;
}

.dot.top-left    { grid-area: tl; }
.dot.top-right   { grid-area: tr; }
.dot.mid-left    { grid-area: ml; }
.dot.center      { grid-area: c; }
.dot.mid-right   { grid-area: mr; }
.dot.bot-left    { grid-area: bl; }
.dot.bot-right   { grid-area: br; }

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
