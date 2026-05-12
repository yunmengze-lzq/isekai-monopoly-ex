import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Settings } from '@/types/settings'

const STORAGE_KEY = 'isekai-settings'

export const useSettingsStore = defineStore('settings', () => {
  const defaults: Settings = {
    aiProvider: 'disabled',
    apiKeys: { minimax: '', claude: '', openai: '', disabled: '' },
    aiNarration: true,
    aiPortrait: false,
    diceMode: '2d',
    boardTheme: 'arcane_table',
    soundEnabled: false,
    fxEnabled: true,
    performanceMode: false,
  }

  const settings = ref<Settings>({ ...defaults })

  // 从本地存储加载
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const saved = JSON.parse(raw)
        settings.value = { ...defaults, ...saved, apiKeys: { ...defaults.apiKeys, ...saved.apiKeys } }
      }
    } catch { /* ignore */ }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings.value))
    } catch { /* ignore */ }
  }

  function update<K extends keyof Settings>(key: K, val: Settings[K]) {
    settings.value[key] = val
    save()
  }

  function setApiKey(provider: string, key: string) {
    settings.value.apiKeys[provider as keyof typeof settings.value.apiKeys] = key
    save()
  }

  const currentApiKey = computed(() =>
    settings.value.apiKeys[settings.value.aiProvider] || ''
  )

  const aiEnabled = computed(() =>
    settings.value.aiProvider !== 'disabled' && !!currentApiKey.value
  )

  load()

  return { settings, update, setApiKey, currentApiKey, aiEnabled, load, save }
})
