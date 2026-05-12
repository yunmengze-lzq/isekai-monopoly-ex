<template>
  <Teleport to="body">
    <div class="toast-stack">
      <TransitionGroup name="toast">
        <div v-for="t in ui.toasts" :key="t.id" class="toast-item">
          {{ t.msg }}
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useUIStore } from '@/stores/uiStore'
const ui = useUIStore()
</script>

<style scoped>
.toast-stack {
  position: fixed; top: calc(60px + var(--safe-top)); left: 50%; transform: translateX(-50%);
  z-index: 9000; display: flex; flex-direction: column; gap: 6px; pointer-events: none;
  align-items: center;
}
.toast-item {
  background: rgba(6,5,13,.9); border: 1px solid var(--border2);
  backdrop-filter: blur(12px);
  padding: 9px 20px;
  font-family: var(--font-m); font-size: 11px; color: var(--neon-cyan); letter-spacing: 1px;
  white-space: nowrap;
  box-shadow: 0 4px 16px rgba(0,0,0,.5);
}
.toast-enter-active { transition: all .3s cubic-bezier(.175,.885,.32,1.275); }
.toast-leave-active { transition: all .25s ease; }
.toast-enter-from { opacity: 0; transform: translateY(-10px) scale(.9); }
.toast-leave-to   { opacity: 0; transform: translateY(-6px) scale(.95); }
</style>
