import { defineStore } from 'pinia'
import { ref } from 'vue'

export type ModalType = 'buy' | 'upgrade' | 'skill-target' | null
export type BottomTab = 'board' | 'players' | 'log'
export interface RoomConfig {
  roomName: string
  roomCode: string
  playerCount: number
  humanPlayerCount: number
  startMoney: number
}

interface Toast { id: number; msg: string; dur: number }

let toastId = 0

export const useUIStore = defineStore('ui', () => {
  const currentScreen = ref<'home' | 'room' | 'pick' | 'game' | 'end'>('home')
  const roomConfig = ref<RoomConfig>({
    roomName: '异界棋桌',
    roomCode: 'EX-' + Math.random().toString(36).slice(2, 6).toUpperCase(),
    playerCount: 3,
    humanPlayerCount: 1,
    startMoney: 40000,
  })
  const bottomTab = ref<BottomTab>('board')
  const showSettings = ref(false)
  const toasts = ref<Toast[]>([])
  const animLock = ref(false)  // 动画进行中时锁定操作

  function goto(screen: typeof currentScreen.value) {
    currentScreen.value = screen
  }

  function toast(msg: string, dur = 2200) {
    const id = toastId++
    toasts.value.push({ id, msg, dur })
    setTimeout(() => {
      toasts.value = toasts.value.filter(t => t.id !== id)
    }, dur + 400)
  }

  function setRoomConfig(cfg: RoomConfig) {
    roomConfig.value = cfg
  }

  return { currentScreen, roomConfig, bottomTab, showSettings, toasts, animLock, goto, toast, setRoomConfig }
})
