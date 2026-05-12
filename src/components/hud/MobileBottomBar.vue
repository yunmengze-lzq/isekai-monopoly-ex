<template>
  <nav class="bottom-nav">
    <button
      v-for="tab in tabs" :key="tab.id"
      class="nav-btn"
      :class="{ active: modelValue === tab.id }"
      @click="$emit('update:modelValue', tab.id)"
    >
      <span class="nav-icon">{{ tab.icon }}</span>
      <span class="nav-label">{{ tab.label }}</span>
      <!-- 活跃玩家指示点 -->
      <div v-if="tab.id === 'players' && activePulse" class="nav-pulse"></div>
    </button>
  </nav>
</template>

<script setup lang="ts">
import type { BottomTab } from '@/stores/uiStore'

defineProps<{
  modelValue: BottomTab
  activePulse?: boolean
}>()
defineEmits<{ 'update:modelValue': [v: BottomTab] }>()

const tabs = [
  { id: 'board'   as BottomTab, icon: '🗺️', label: '棋盘' },
  { id: 'players' as BottomTab, icon: '👥', label: '玩家' },
  { id: 'log'     as BottomTab, icon: '📋', label: '日志' },
]
</script>

<style scoped>
.bottom-nav {
  display: flex;
  height: var(--bottom-nav-h);
  background: rgba(6,5,13,.95);
  border-top: 1px solid var(--border2);
  backdrop-filter: blur(16px);
  padding-bottom: var(--safe-bottom);
}

.nav-btn {
  flex: 1;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  gap: 3px; position: relative;
  color: var(--ink2);
  transition: all .2s;
  padding-bottom: 4px;
}
.nav-btn.active { color: var(--neon-cyan); }
.nav-btn.active::after {
  content: '';
  position: absolute; top: 0; left: 50%; transform: translateX(-50%);
  width: 24px; height: 2px;
  background: var(--neon-cyan);
  box-shadow: 0 0 6px var(--neon-cyan);
}

.nav-icon { font-size: 20px; line-height: 1; }
.nav-label { font-family: var(--font-m); font-size: 9px; letter-spacing: 1px; }

.nav-pulse {
  position: absolute; top: 6px; right: calc(50% - 16px);
  width: 6px; height: 6px; border-radius: 50%;
  background: var(--neon-red);
  animation: pulse .8s infinite;
}
</style>
