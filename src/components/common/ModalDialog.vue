<template>
  <Teleport to="body">
    <div class="modal-overlay" :class="{ show: !!modelValue }" @click.self="$emit('resolve', 'skip')">
      <div class="modal-box" v-if="modelValue">
        <div class="modal-top-bar"></div>
        <div class="modal-title">{{ modelValue.title }}</div>
        <div class="modal-sub">{{ modelValue.sub }}</div>
        <div v-if="modelValue.tile?.type === 'prop'" class="modal-info">
          <div class="info-row"><span class="info-label">地产</span><span class="info-val">{{ modelValue.tile.name }}</span></div>
          <div class="info-row"><span class="info-label">售价</span><span class="info-val">{{ fmt(modelValue.tile.price) }}</span></div>
          <div class="info-row"><span class="info-label">租金</span><span class="info-val">{{ fmt(modelValue.tile.rent) }}</span></div>
          <div class="info-row"><span class="info-label">等级</span><span class="info-val">Lv{{ modelValue.tile.level + 1 }}</span></div>
        </div>
        <div class="modal-actions">
          <button v-for="[lbl, val] in modelValue.buttons" :key="val"
            class="modal-btn"
            :class="val === 'skip' || val === 'no' ? 'cancel' : 'confirm'"
            @click="$emit('resolve', val)"
          >{{ lbl }}</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { fmt } from '@/utils/format'
defineProps<{ modelValue: any }>()
defineEmits<{ resolve: [val: string] }>()
</script>

<style scoped>
.modal-overlay {
  position: fixed; inset: 0; z-index: 1000;
  background: rgba(0,0,0,.75); backdrop-filter: blur(12px);
  display: flex; align-items: center; justify-content: center;
  opacity: 0; pointer-events: none; transition: opacity .3s;
}
.modal-overlay.show { opacity: 1; pointer-events: auto; }
.modal-box {
  width: min(400px, 90vw);
  background: linear-gradient(155deg, var(--paper3), var(--paper2));
  border: 1px solid var(--border2);
  box-shadow: 0 0 0 1px rgba(240,192,64,.12), 0 32px 64px rgba(0,0,0,.7);
  padding: 24px 24px 20px;
  transform: scale(.93) translateY(10px);
  transition: transform .3s; position: relative; overflow: hidden;
  animation: popIn .3s cubic-bezier(.175,.885,.32,1.275);
}
.modal-overlay.show .modal-box { transform: scale(1) translateY(0); }
.modal-top-bar { position: absolute; top: 0; left: 0; right: 0; height: 2px; background: linear-gradient(90deg, transparent, var(--neon-gold) 40%, var(--neon-red) 60%, transparent); }
.modal-title { font-family: var(--font-d); font-size: 20px; letter-spacing: 4px; color: var(--neon-gold); margin-bottom: 8px; }
.modal-sub { font-size: 13px; color: var(--ink1); line-height: 1.7; margin-bottom: 14px; }
.modal-info { background: rgba(0,0,0,.3); border: 1px solid var(--border); padding: 10px 12px; margin-bottom: 14px; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.info-row { font-size: 11px; }
.info-label { color: var(--ink2); margin-right: 4px; }
.info-val { color: var(--neon-cyan); font-family: var(--font-m); font-weight: 700; }
.modal-actions { display: flex; gap: 8px; }
.modal-btn { flex: 1; padding: 12px; cursor: pointer; font-family: var(--font-d); font-size: 14px; letter-spacing: 3px; border: 1px solid; transition: all .2s; background: transparent; }
.modal-btn.confirm { border-color: var(--neon-gold); color: var(--neon-gold); }
.modal-btn.confirm:hover { background: rgba(240,192,64,.1); }
.modal-btn.cancel { border-color: var(--border2); color: var(--ink2); }
.modal-btn.cancel:hover { border-color: rgba(255,255,255,.3); color: var(--ink0); }
</style>
