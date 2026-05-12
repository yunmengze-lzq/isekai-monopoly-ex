<template>
  <Teleport to="body">
    <div class="shop-overlay" :class="{ show: modelValue }" @click.self="close">
      <div class="shop-panel">
        <div class="sp-head">
          <span class="sp-title">🛍 异界商店</span>
          <div class="sp-wallet">
            <span class="sw-label">持有</span>
            <span class="sw-amount">{{ fmt(player?.money || 0) }}</span>
          </div>
          <button class="sp-close" @click="close">✕</button>
        </div>

        <div class="sp-body">
          <div
            v-for="item in SHOP_ITEMS" :key="item.id"
            class="shop-item"
            :class="{
              affordable: canAfford(item),
              disabled: !canAfford(item),
              sold: boughtIds.has(item.id) && item.oneUse
            }"
            :style="{ '--ic': item.color }"
          >
            <div class="si-icon">{{ item.icon }}</div>
            <div class="si-info">
              <div class="si-name">{{ item.name }}</div>
              <div class="si-desc">{{ item.desc }}</div>
            </div>
            <div class="si-right">
              <div class="si-price">{{ fmtShort(item.price) }}</div>
              <div class="si-badge" v-if="item.oneUse">一次</div>
              <button
                class="si-buy-btn"
                :disabled="!canAfford(item) || (boughtIds.has(item.id) && item.oneUse)"
                @click.stop="onBuy(item)"
              >
                {{ boughtIds.has(item.id) && item.oneUse ? '已购' : '购买' }}
              </button>
            </div>
          </div>
        </div>

        <div class="sp-foot">
          <span class="sp-tip">购买后立即生效</span>
          <button class="sp-done" @click="close">完成</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Player } from '@/types/game'
import { SHOP_ITEMS, type ShopItem } from '@/data/shop'
import { fmt, fmtShort } from '@/utils/format'

const props = defineProps<{
  modelValue: boolean
  player: Player | null
}>()

const emit = defineEmits<{
  'update:modelValue': [v: boolean]
  'buy': [item: ShopItem]
}>()

const boughtIds = ref(new Set<string>())

// 每次打开商店重置已购记录（本回合内记录一次性购买）
watch(() => props.modelValue, (v) => {
  if (v) boughtIds.value = new Set()
})

function canAfford(item: ShopItem) {
  return (props.player?.money || 0) >= item.price
}

function onBuy(item: ShopItem) {
  if (!props.player) return
  if (!canAfford(item)) return
  if (boughtIds.value.has(item.id) && item.oneUse) return

  // 直接扣钱并记录
  props.player.money -= item.price
  if (item.oneUse) boughtIds.value.add(item.id)
  emit('buy', item)
}

function close() {
  emit('update:modelValue', false)
}
</script>

<style scoped>
.shop-overlay {
  position: fixed; inset: 0; z-index: 1800;
  background: rgba(0,0,0,.78); backdrop-filter: blur(14px);
  display: flex; align-items: center; justify-content: center;
  opacity: 0; pointer-events: none; transition: opacity .3s;
}
.shop-overlay.show { opacity: 1; pointer-events: auto; }

.shop-panel {
  width: min(500px, 94vw); max-height: 88vh;
  background: linear-gradient(160deg, var(--paper3), var(--paper2));
  border: 1px solid var(--border2);
  box-shadow: 0 0 0 1px rgba(240,192,64,.1), 0 32px 64px rgba(0,0,0,.8);
  display: flex; flex-direction: column;
  animation: popIn .3s cubic-bezier(.175,.885,.32,1.275);
}

.sp-head {
  display: flex; align-items: center; gap: 10px;
  padding: 16px 18px 12px; border-bottom: 1px solid var(--border); flex-shrink: 0;
}
.sp-title { font-family: var(--font-d); font-size: 18px; letter-spacing: 3px; color: var(--neon-gold); flex: 1; }
.sp-wallet { display: flex; align-items: baseline; gap: 4px; }
.sw-label { font-family: var(--font-m); font-size: 8px; color: var(--ink2); letter-spacing: 1px; }
.sw-amount { font-family: var(--font-m); font-size: 14px; font-weight: 700; color: var(--neon-green); }
.sp-close { width: 30px; height: 30px; border-radius: 50%; background: rgba(255,255,255,.06); color: var(--ink2); font-size: 13px; display: flex; align-items: center; justify-content: center; transition: all .2s; cursor: pointer; border: none; }
.sp-close:hover { background: rgba(255,255,255,.14); color: var(--ink0); }

.sp-body { overflow-y: auto; padding: 8px 14px; flex: 1; display: flex; flex-direction: column; gap: 6px; }

.shop-item {
  display: flex; align-items: center; gap: 12px;
  padding: 11px 12px; border: 1px solid var(--border);
  background: rgba(255,255,255,.015); position: relative; overflow: hidden;
  transition: all .2s;
}
.shop-item::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--ic); opacity: 0; transition: opacity .2s; }
.shop-item.affordable:hover { border-color: var(--ic); background: rgba(255,255,255,.035); }
.shop-item.affordable:hover::before { opacity: 1; }
.shop-item.disabled { opacity: .35; }
.shop-item.sold { opacity: .4; }

.si-icon { font-size: 22px; flex-shrink: 0; filter: drop-shadow(0 0 5px var(--ic)); }
.si-info { flex: 1; min-width: 0; }
.si-name { font-family: var(--font-d); font-size: 13px; color: var(--ic); letter-spacing: 1px; margin-bottom: 3px; }
.si-desc { font-size: 10px; color: var(--ink2); line-height: 1.5; }
.si-right { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; flex-shrink: 0; }
.si-price { font-family: var(--font-m); font-size: 14px; font-weight: 700; color: var(--neon-gold); }
.si-badge { font-size: 8px; color: var(--neon-red); border: 1px solid var(--neon-red); padding: 1px 4px; font-family: var(--font-m); }
.si-buy-btn {
  padding: 5px 12px; border: 1px solid var(--ic); background: transparent;
  color: var(--ic); font-family: var(--font-m); font-size: 10px; letter-spacing: 1px;
  cursor: pointer; transition: all .2s; white-space: nowrap;
}
.si-buy-btn:not(:disabled):hover { background: color-mix(in srgb, var(--ic) 15%, transparent); }
.si-buy-btn:disabled { opacity: .35; cursor: not-allowed; border-color: var(--border); color: var(--ink2); }

.sp-foot { display: flex; align-items: center; justify-content: space-between; padding: 10px 16px; border-top: 1px solid var(--border); flex-shrink: 0; }
.sp-tip { font-family: var(--font-m); font-size: 9px; color: var(--ink2); letter-spacing: 1px; }
.sp-done { padding: 9px 22px; border: 1px solid var(--neon-gold); color: var(--neon-gold); font-family: var(--font-d); font-size: 13px; letter-spacing: 3px; transition: all .2s; background: transparent; cursor: pointer; }
.sp-done:hover { background: rgba(240,192,64,.1); }
</style>
