<template>
  <Teleport to="body">
    <div class="event-overlay" :class="{ show: !!modelValue }" @click.self="$emit('close')">
      <div class="event-card" v-if="modelValue" :style="{ '--ec': modelValue.color }">
        <div class="ec-glow"></div>
        <div class="ec-badge">{{ modelValue.badge }}</div>
        <div class="ec-icon">{{ modelValue.icon }}</div>
        <div class="ec-title">{{ modelValue.title }}</div>
        <div class="ec-desc">{{ modelValue.desc }}</div>
        <button class="ec-btn" @click="$emit('close')">确 认</button>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
defineProps<{ modelValue: any }>()
defineEmits<{ close: [] }>()
</script>

<style scoped>
.event-overlay {
  position: fixed; inset: 0; z-index: 1200;
  background: rgba(0,0,0,.8); backdrop-filter: blur(16px);
  display: flex; align-items: center; justify-content: center;
  opacity: 0; pointer-events: none; transition: opacity .3s;
}
.event-overlay.show { opacity: 1; pointer-events: auto; }

.event-card {
  width: min(320px, 88vw);
  background: linear-gradient(155deg, var(--paper3), var(--paper2));
  border: 1px solid var(--ec, var(--neon-gold));
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--ec) 20%, transparent), 0 0 60px color-mix(in srgb, var(--ec) 25%, transparent);
  padding: 32px 24px 24px;
  text-align: center; position: relative; overflow: hidden;
  animation: popIn .4s cubic-bezier(.175,.885,.32,1.275);
}

.ec-glow {
  position: absolute; inset: -20px;
  background: radial-gradient(ellipse at 50% 0%, color-mix(in srgb, var(--ec) 20%, transparent), transparent 70%);
  pointer-events: none;
}

.ec-badge {
  position: absolute; top: 0; left: 0; right: 0;
  padding: 5px;
  background: color-mix(in srgb, var(--ec) 20%, transparent);
  border-bottom: 1px solid color-mix(in srgb, var(--ec) 30%, transparent);
  font-family: var(--font-m); font-size: 9px; letter-spacing: 4px;
  color: var(--ec);
}

.ec-icon {
  font-size: 56px; margin: 8px 0 12px;
  filter: drop-shadow(0 0 16px var(--ec));
  animation: float 2s ease-in-out infinite;
}

.ec-title {
  font-family: var(--font-d); font-size: 24px; letter-spacing: 5px;
  color: var(--ec); margin-bottom: 12px;
  text-shadow: 0 0 20px var(--ec);
}

.ec-desc {
  font-size: 13px; color: var(--ink1); line-height: 1.8;
  margin-bottom: 20px;
}

.ec-btn {
  padding: 11px 48px;
  border: 1px solid var(--ec); color: var(--ec);
  font-family: var(--font-d); font-size: 14px; letter-spacing: 5px;
  transition: all .2s; background: transparent; cursor: pointer;
}
.ec-btn:hover {
  background: color-mix(in srgb, var(--ec) 15%, transparent);
  box-shadow: 0 0 16px color-mix(in srgb, var(--ec) 30%, transparent);
}
</style>
