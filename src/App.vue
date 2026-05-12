<template>
  <div id="root">
    <Transition :name="transName" mode="out-in">
      <HomeScreen          v-if="ui.currentScreen === 'home'"
        @start="ui.goto('pick')"
        @create-room="ui.goto('room')"
      />
      <RoomScreen          v-else-if="ui.currentScreen === 'room'"
        @back="ui.goto('home')"
        @created="onRoomCreated"
      />
      <CharacterPickScreen v-else-if="ui.currentScreen === 'pick'"
        :room="ui.roomConfig"
        @back="ui.goto('home')"
        @enter="onEnter"
      />
      <GameScreen          v-else-if="ui.currentScreen === 'game'"
        @end="ui.goto('end')"
      />
      <EndScreen           v-else-if="ui.currentScreen === 'end'"
        @restart="ui.goto('pick')"
        @home="ui.goto('home')"
      />
    </Transition>
    <ToastManager />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useUIStore } from '@/stores/uiStore'
import { useGameStore } from '@/stores/gameStore'
import { useSettingsStore } from '@/stores/settingsStore'
import HomeScreen from '@/screens/HomeScreen.vue'
import RoomScreen from '@/screens/RoomScreen.vue'
import CharacterPickScreen from '@/screens/CharacterPickScreen.vue'
import GameScreen from '@/screens/GameScreen.vue'
import EndScreen from '@/screens/EndScreen.vue'
import ToastManager from '@/components/common/ToastManager.vue'
import type { RoomConfig } from '@/stores/uiStore'

const ui = useUIStore()
const G  = useGameStore()
const settings = useSettingsStore()
const transName = ref('slide-right')

function onRoomCreated(cfg: RoomConfig) {
  ui.setRoomConfig(cfg)
  settings.update('boardTheme', settings.settings.boardTheme)
  transName.value = 'slide-left'
  ui.goto('pick')
}

function onEnter(opts: { charId: string; playerCount: number; startMoney: number }) {
  const room = ui.roomConfig
  G.initGame({
    humanCharId: opts.charId,
    playerCount:  opts.playerCount,
    startMoney:   opts.startMoney,
    humanPlayerCount: room.humanPlayerCount,
    theme:        settings.settings.boardTheme,
  })
  transName.value = 'slide-left'
  ui.goto('game')
}
</script>

<style>
@import '@/assets/global.css';

#root {
  width: 100vw; height: 100vh; height: 100dvh;
  overflow: hidden; position: relative;
}

/* 页面切换动画 */
.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active { transition: all .35s cubic-bezier(.4,0,.2,1); }

.slide-left-enter-from  { opacity: 0; transform: translateX(40px); }
.slide-left-leave-to    { opacity: 0; transform: translateX(-40px); }
.slide-right-enter-from { opacity: 0; transform: translateX(-40px); }
.slide-right-leave-to   { opacity: 0; transform: translateX(40px); }
</style>
