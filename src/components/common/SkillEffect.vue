<template>
  <Teleport to="body">
    <div v-if="visible" class="skill-fx-overlay">
      <!-- 全屏闪光 -->
      <div class="skill-flash" :style="{ background: `radial-gradient(ellipse at 50% 50%, ${color}55, transparent 70%)` }"></div>

      <!-- 角色大头特写 -->
      <div class="skill-char-wrap" :style="{ '--sc': color, '--sg': glow }">
        <CharacterAvatar
          :characterId="charId" :color="color" :glow="glow"
          :emoji="emoji" state="skill" :size="120"
        />
      </div>

      <!-- 技能名称横幅 -->
      <div class="skill-banner">
        <div class="sb-line"></div>
        <div class="sb-name" :style="{ color }">{{ skillName }}</div>
        <div class="sb-line"></div>
      </div>

      <!-- 技能描述 -->
      <div class="skill-desc">{{ skillDesc }}</div>

      <!-- 粒子爆炸 -->
      <div v-for="i in 16" :key="i" class="skill-particle" :style="pStyle(i)"></div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CharacterAvatar from '@/components/characters/CharacterAvatar.vue'
import { sleep } from '@/utils/math'

const visible  = ref(false)
const charId   = ref('')
const color    = ref('#8b5cf6')
const glow     = ref('rgba(139,92,246,.5)')
const emoji    = ref('👑')
const skillName = ref('')
const skillDesc = ref('')

async function show(opts: {
  charId: string; color: string; glow: string; emoji: string
  skillName: string; skillDesc: string
}) {
  Object.assign({ charId: charId, color: color, glow: glow, emoji: emoji,
    skillName: skillName, skillDesc: skillDesc }, {})
  charId.value = opts.charId; color.value = opts.color; glow.value = opts.glow
  emoji.value = opts.emoji; skillName.value = opts.skillName; skillDesc.value = opts.skillDesc
  visible.value = true
  await sleep(2200)
  visible.value = false
}

function pStyle(i: number) {
  const angle = (i / 16) * 360
  const dist  = 80 + Math.random() * 80
  return {
    '--angle': angle + 'deg', '--dist': dist + 'px',
    '--sc': color.value,
    animationDelay: (Math.random() * 0.3) + 's',
  }
}

defineExpose({ show })
</script>

<style scoped>
.skill-fx-overlay {
  position: fixed; inset: 0; z-index: 3000;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  pointer-events: none;
  animation: overlayIn .15s ease forwards, overlayOut .3s ease 1.9s forwards;
}
@keyframes overlayIn  { from{opacity:0} to{opacity:1} }
@keyframes overlayOut { from{opacity:1} to{opacity:0} }

.skill-flash {
  position: absolute; inset: 0;
  animation: flashPulse 2.2s ease;
}
@keyframes flashPulse {
  0%   { opacity: 0 }
  10%  { opacity: 1 }
  100% { opacity: 0.3 }
}

.skill-char-wrap {
  position: relative; z-index: 2;
  filter: drop-shadow(0 0 30px var(--sc)) drop-shadow(0 0 60px var(--sg));
  animation: charPop .4s cubic-bezier(.175,.885,.32,1.275);
}
@keyframes charPop { from{transform:scale(0.5) translateY(30px);opacity:0} to{transform:scale(1) translateY(0);opacity:1} }

.skill-banner {
  display: flex; align-items: center; gap: 16px;
  margin-top: 16px; width: 80%; max-width: 360px;
  animation: slideUp .3s .15s both;
}
.sb-line { flex: 1; height: 1px; background: currentColor; opacity: 0.4; }
.sb-name {
  font-family: var(--font-d); font-size: clamp(20px, 6vw, 32px);
  font-weight: 900; letter-spacing: 6px; white-space: nowrap;
  text-shadow: 0 0 20px currentColor;
}

.skill-desc {
  margin-top: 8px; font-size: 13px; color: rgba(255,255,255,.7);
  font-family: var(--font-s); letter-spacing: 1px; text-align: center;
  max-width: 280px; line-height: 1.6;
  animation: slideUp .3s .25s both;
}

/* 粒子 */
.skill-particle {
  position: absolute; top: 50%; left: 50%;
  width: 6px; height: 6px; border-radius: 50%;
  background: var(--sc); box-shadow: 0 0 6px var(--sc);
  animation: skillParticle 1.2s ease-out forwards;
}
@keyframes skillParticle {
  0%   { opacity:1; transform:rotate(var(--angle)) translateX(0) scale(1); }
  100% { opacity:0; transform:rotate(var(--angle)) translateX(var(--dist)) scale(0.3); }
}
</style>
