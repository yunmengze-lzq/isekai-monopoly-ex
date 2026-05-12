<template>
  <div
    class="char-avatar"
    :class="[`state-${currentState}`, { 'no-img': imgError }]"
    :style="{ '--cc': color, '--cg': glow, width: size + 'px', height: size + 'px' }"
  >
    <img
      v-if="!imgError"
      :src="imgSrc"
      :alt="characterId"
      class="char-img"
      @error="onImgError"
      @load="imgError = false"
      draggable="false"
    />
    <svg v-else viewBox="0 0 60 80" class="char-fallback" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="30" cy="74" rx="14" ry="4" fill="rgba(0,0,0,0.4)" />
      <rect x="18" y="38" width="24" height="26" rx="4" :fill="color + '44'" :stroke="color" stroke-width="1.5" />
      <circle cx="30" cy="22" r="16" fill="#1a1830" :stroke="color" stroke-width="2" />
      <circle cx="24" cy="21" r="2.5" :fill="color" />
      <circle cx="36" cy="21" r="2.5" :fill="color" />
      <ellipse cx="30" cy="10" rx="14" ry="9" :fill="color" opacity="0.9" />
      <ellipse cx="30" cy="14" rx="10" ry="6" fill="#1a1830" />
      <text x="30" y="52" text-anchor="middle" font-size="14">{{ emoji }}</text>
    </svg>

    <div class="state-fx" :class="`fx-${currentState}`">
      <div v-if="currentState === 'idle'" class="fx-ring"></div>
      <template v-if="currentState === 'walk'">
        <div class="fx-step step-a"></div>
        <div class="fx-step step-b"></div>
      </template>
      <template v-if="currentState === 'skill'">
        <div class="fx-skill-ring ring1"></div>
        <div class="fx-skill-ring ring2"></div>
        <div class="fx-skill-burst"></div>
        <div
          v-for="i in 6"
          :key="i"
          class="fx-skill-particle"
          :style="{ '--angle': (i / 6 * 360) + 'deg', '--delay': (i / 6 * 0.8) + 's' }"
        ></div>
      </template>
      <template v-if="currentState === 'win'">
        <div
          v-for="i in 5"
          :key="i"
          class="fx-win-star"
          :style="{ '--wx': (i * 18 - 5) + '%', '--wy': (i % 2 * 40) + '%', '--wd': (0.3 + i * 0.08) + 's', '--wds': (i * 0.2) + 's' }"
        >*</div>
      </template>
      <template v-if="currentState === 'lose'">
        <div v-for="i in 4" :key="i" class="fx-rain" :style="{ '--rx': (i * 24) + '%', '--rd': (0.3 + i * 0.15) + 's' }"></div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { getCharImg, getCharStateImgs } from '@/data/characterImages'

const props = defineProps<{
  characterId: string
  color: string
  glow: string
  emoji: string
  state?: 'idle' | 'walk' | 'skill' | 'win' | 'lose'
  size?: number
}>()

const currentState = computed(() => props.state || 'idle')
const size = computed(() => props.size || 48)
const imgError = ref(false)
const imgSrc = computed(() => getCharImg(props.characterId, currentState.value))

watch(imgSrc, () => { imgError.value = false })
watch(
  () => props.characterId,
  (id) => {
    getCharStateImgs(id).forEach((src) => {
      const img = new Image()
      img.src = src
    })
  },
  { immediate: true },
)

function onImgError() { imgError.value = true }
</script>

<style scoped>
.char-avatar {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  overflow: visible;
  flex-shrink: 0;
  isolation: isolate;
  filter: drop-shadow(0 10px 14px rgba(0,0,0,.36));
}
.char-avatar::before {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 2%;
  z-index: -1;
  width: 76%;
  height: 18%;
  transform: translateX(-50%);
  border-radius: 50%;
  background: radial-gradient(ellipse, var(--cg), transparent 70%);
  opacity: .55;
  filter: blur(6px);
}
.char-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: bottom center;
  pointer-events: none;
  user-select: none;
  transform-origin: 50% 88%;
}
.char-fallback { width: 100%; height: 100%; }
.state-fx { position: absolute; inset: -20% -10% -5%; pointer-events: none; overflow: visible; }

.fx-ring {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 70%;
  padding-bottom: 20%;
  border: 1.5px solid var(--cc);
  border-radius: 50%;
  opacity: 0;
  animation: idleRing 3s ease-in-out infinite;
}
@keyframes idleRing {
  0% { opacity: 0; transform: translateX(-50%) scale(.5); }
  30% { opacity: .4; }
  100% { opacity: 0; transform: translateX(-50%) scale(1.3); }
}
.state-idle .char-img { animation: breathe 3.2s ease-in-out infinite; }
@keyframes breathe {
  0%,100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-4%) scale(1.015); }
}

.state-walk .char-img {
  animation: walkBounce .42s ease-in-out infinite alternate;
  filter: drop-shadow(0 0 7px var(--cc));
}
@keyframes walkBounce {
  from { transform: translateY(0) rotate(-2deg) skewX(-1deg); }
  to { transform: translateY(-9%) rotate(2deg) skewX(1deg); }
}
.fx-step {
  position: absolute;
  bottom: -2%;
  left: 50%;
  width: 18%;
  height: 5%;
  border-radius: 999px;
  background: var(--cc);
  box-shadow: 0 0 8px var(--cc);
  opacity: 0;
  transform: translateX(-50%);
  animation: stepTrace .7s ease-out infinite;
}
.step-b { animation-delay: .35s; }
@keyframes stepTrace {
  0% { opacity: .8; transform: translateX(-50%) translateY(0) scale(.45); }
  100% { opacity: 0; transform: translateX(-50%) translateY(9px) scale(1.8); }
}

.state-skill .char-img {
  animation: skillShake .12s ease-in-out infinite alternate;
  filter: brightness(1.32) saturate(1.1) drop-shadow(0 0 11px var(--cc));
}
@keyframes skillShake {
  from { transform: translateX(-2px) scale(1.05); }
  to { transform: translateX(2px) scale(1.1); }
}
.fx-skill-ring {
  position: absolute;
  bottom: 5%;
  left: 50%;
  width: 90%;
  padding-bottom: 25%;
  border-radius: 50%;
  transform: translateX(-50%);
}
.ring1 { border: 2px solid var(--cc); animation: skillRing .7s ease-out infinite; }
.ring2 { border: 1px solid var(--cc); animation: skillRing .7s ease-out .35s infinite; opacity: .6; }
@keyframes skillRing {
  0% { opacity: .8; transform: translateX(-50%) scale(.4); }
  100% { opacity: 0; transform: translateX(-50%) scale(1.8); }
}
.fx-skill-burst {
  position: absolute;
  top: 30%;
  left: 50%;
  width: 40%;
  padding-bottom: 40%;
  transform: translate(-50%,-50%);
  border-radius: 50%;
  background: radial-gradient(circle, var(--cc) 0%, transparent 70%);
  animation: burstPulse .5s ease-in-out infinite alternate;
  opacity: .35;
}
@keyframes burstPulse {
  from { transform: translate(-50%,-50%) scale(.8); opacity: .2; }
  to { transform: translate(-50%,-50%) scale(1.4); opacity: .45; }
}
.fx-skill-particle {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--cc);
  box-shadow: 0 0 7px var(--cc);
  animation: particleFly .9s var(--delay,0s) ease-out infinite;
}
@keyframes particleFly {
  0% { opacity: 1; transform: rotate(var(--angle)) translateX(0); }
  100% { opacity: 0; transform: rotate(var(--angle)) translateX(40px); }
}

.state-win .char-img {
  animation: winJump .55s cubic-bezier(.175,.885,.32,1.3) infinite alternate;
  filter: brightness(1.2) drop-shadow(0 0 10px var(--cc));
}
@keyframes winJump {
  from { transform: translateY(0) rotate(-3deg); }
  to { transform: translateY(-12%) rotate(4deg); }
}
.fx-win-star {
  position: absolute;
  left: var(--wx,30%);
  top: var(--wy,20%);
  font-size: 10px;
  color: var(--cc);
  text-shadow: 0 0 8px var(--cc);
  animation: starFloat var(--wd,.5s) var(--wds,0s) ease-in-out infinite alternate;
}
@keyframes starFloat {
  from { transform: translateY(0) scale(.8) rotate(0); opacity: .6; }
  to { transform: translateY(-8px) scale(1.2) rotate(25deg); opacity: 1; }
}

.state-lose .char-img {
  filter: grayscale(.6) brightness(.7);
  transform: rotate(-6deg) translateY(5%);
  transform-origin: bottom center;
}
.fx-rain {
  position: absolute;
  top: -5%;
  left: var(--rx,25%);
  width: 1.5px;
  height: 20%;
  background: linear-gradient(180deg, transparent, var(--cc));
  opacity: .4;
  animation: rainFall var(--rd,.4s) linear infinite;
}
@keyframes rainFall {
  from { transform: translateY(-10px); opacity: .5; }
  to { transform: translateY(120%); opacity: 0; }
}
</style>
