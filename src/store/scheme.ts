import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { DesignScheme, SceneState, FavoriteView, ExportConfig, WatermarkConfig } from '@/types'
import { useSceneStore } from './scene'

const STORAGE_KEY_SCHEMES = 'digital-twin-schemes'
const STORAGE_KEY_FAVORITES = 'digital-twin-favorite-views'
const STORAGE_KEY_EXPORT_CONFIG = 'digital-twin-export-config'

function generateId(): string {
  return `scheme-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

function generateViewId(): string {
  return `view-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(key)
    if (stored) {
      return JSON.parse(stored) as T
    }
  } catch (e) {
    console.error('Failed to load from storage:', e)
  }
  return defaultValue
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.error('Failed to save to storage:', e)
  }
}

const defaultExportConfig: ExportConfig = {
  format: 'png',
  quality: 0.92,
  width: 0,
  height: 0,
  watermark: {
    enabled: false,
    text: '数字孪生系统',
    fontSize: 24,
    color: '#ffffff',
    opacity: 0.5,
    position: 'bottomRight',
    offsetX: 20,
    offsetY: 20
  }
}

export const useSchemeStore = defineStore('scheme', () => {
  const schemes = ref<Map<string, DesignScheme>>(new Map())
  const currentSchemeId = ref<string | null>(null)
  const favoriteViews = ref<FavoriteView[]>([])
  const exportConfig = ref<ExportConfig>({ ...defaultExportConfig })

  const sceneStore = useSceneStore()

  const schemeList = computed(() => Array.from(schemes.value.values()))

  const templateSchemes = computed(() =>
    schemeList.value.filter(s => s.isTemplate)
  )

  const currentScheme = computed(() =>
    currentSchemeId.value ? schemes.value.get(currentSchemeId.value) : null
  )

  const sortedFavoriteViews = computed(() =>
    [...favoriteViews.value].sort((a, b) => b.createdAt - a.createdAt)
  )

  function initialize(): void {
    const storedSchemes = loadFromStorage<DesignScheme[]>(STORAGE_KEY_SCHEMES, [])
    schemes.value = new Map(storedSchemes.map(s => [s.id, s]))

    const storedFavorites = loadFromStorage<FavoriteView[]>(STORAGE_KEY_FAVORITES, [])
    favoriteViews.value = storedFavorites

    const storedExportConfig = loadFromStorage<ExportConfig>(STORAGE_KEY_EXPORT_CONFIG, defaultExportConfig)
    exportConfig.value = { ...defaultExportConfig, ...storedExportConfig }

    if (storedSchemes.length === 0) {
      createDefaultScheme()
    } else {
      const active = storedSchemes.find(s => s.isActive)
      if (active) {
        currentSchemeId.value = active.id
      } else if (storedSchemes.length > 0) {
        currentSchemeId.value = storedSchemes[0].id
      }
    }
  }

  function saveSchemesToStorage(): void {
    saveToStorage(STORAGE_KEY_SCHEMES, schemeList.value)
  }

  function saveFavoritesToStorage(): void {
    saveToStorage(STORAGE_KEY_FAVORITES, favoriteViews.value)
  }

  function saveExportConfigToStorage(): void {
    saveToStorage(STORAGE_KEY_EXPORT_CONFIG, exportConfig.value)
  }

  function createDefaultScheme(): void {
    const defaultScheme: DesignScheme = {
      id: generateId(),
      name: '默认方案',
      description: '系统默认创建设计方案',
      isTemplate: false,
      isActive: true,
      sceneState: {
        devices: [],
        pipelines: [],
        workshops: [],
        layers: [],
        viewPresets: []
      },
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    schemes.value.set(defaultScheme.id, defaultScheme)
    currentSchemeId.value = defaultScheme.id
    saveSchemesToStorage()
  }

  function captureSceneState(): SceneState {
    return {
      devices: Array.from(sceneStore.devices.values()),
      pipelines: Array.from(sceneStore.pipelines.values()),
      workshops: Array.from(sceneStore.workshops.values()),
      layers: Array.from(sceneStore.layers.values()),
      viewPresets: sceneStore.viewPresets
    }
  }

  function applySceneState(state: SceneState): void {
    sceneStore.devices = new Map(state.devices.map(d => [d.id, d]))
    sceneStore.pipelines = new Map(state.pipelines.map(p => [p.id, p]))
    sceneStore.workshops = new Map(state.workshops.map(w => [w.id, w]))
    sceneStore.layers = new Map(state.layers.map(l => [l.id, l]))
    sceneStore.viewPresets = state.viewPresets
  }

  function createScheme(name: string, description: string = '', saveCurrent: boolean = true): DesignScheme {
    const now = Date.now()
    const sceneState = saveCurrent ? captureSceneState() : {
      devices: [],
      pipelines: [],
      workshops: [],
      layers: [],
      viewPresets: []
    }

    const newScheme: DesignScheme = {
      id: generateId(),
      name,
      description,
      isTemplate: false,
      isActive: false,
      sceneState,
      createdAt: now,
      updatedAt: now
    }

    schemes.value.set(newScheme.id, newScheme)
    saveSchemesToStorage()
    return newScheme
  }

  function duplicateScheme(schemeId: string, newName?: string): DesignScheme | null {
    const source = schemes.value.get(schemeId)
    if (!source) return null

    const now = Date.now()
    const name = newName || `${source.name} 副本`

    const newScheme: DesignScheme = {
      id: generateId(),
      name,
      description: source.description,
      isTemplate: false,
      isActive: false,
      sceneState: JSON.parse(JSON.stringify(source.sceneState)),
      createdAt: now,
      updatedAt: now
    }

    schemes.value.set(newScheme.id, newScheme)
    saveSchemesToStorage()
    return newScheme
  }

  function switchScheme(schemeId: string): boolean {
    const scheme = schemes.value.get(schemeId)
    if (!scheme) return false

    if (currentSchemeId.value) {
      const current = schemes.value.get(currentSchemeId.value)
      if (current) {
        current.isActive = false
      }
    }

    scheme.isActive = true
    currentSchemeId.value = schemeId

    applySceneState(scheme.sceneState)
    saveSchemesToStorage()
    return true
  }

  function updateScheme(schemeId: string, updates: Partial<DesignScheme>): boolean {
    const scheme = schemes.value.get(schemeId)
    if (!scheme) return false

    Object.assign(scheme, updates, { updatedAt: Date.now() })
    saveSchemesToStorage()
    return true
  }

  function renameScheme(schemeId: string, newName: string): boolean {
    return updateScheme(schemeId, { name: newName })
  }

  function deleteScheme(schemeId: string): boolean {
    if (!schemes.value.has(schemeId)) return false

    schemes.value.delete(schemeId)

    if (currentSchemeId.value === schemeId) {
      const remaining = schemeList.value
      if (remaining.length > 0) {
        currentSchemeId.value = remaining[0].id
        remaining[0].isActive = true
      } else {
        currentSchemeId.value = null
        createDefaultScheme()
      }
    }

    saveSchemesToStorage()
    return true
  }

  function saveCurrentScheme(): boolean {
    if (!currentSchemeId.value) return false

    const scheme = schemes.value.get(currentSchemeId.value)
    if (!scheme) return false

    scheme.sceneState = captureSceneState()
    scheme.updatedAt = Date.now()
    saveSchemesToStorage()
    return true
  }

  function setAsTemplate(schemeId: string, isTemplate: boolean = true): boolean {
    return updateScheme(schemeId, { isTemplate })
  }

  function createFromTemplate(templateId: string, name: string): DesignScheme | null {
    const template = schemes.value.get(templateId)
    if (!template || !template.isTemplate) return null

    const now = Date.now()
    const newScheme: DesignScheme = {
      id: generateId(),
      name,
      description: `基于模板「${template.name}」创建`,
      isTemplate: false,
      isActive: false,
      sceneState: JSON.parse(JSON.stringify(template.sceneState)),
      createdAt: now,
      updatedAt: now
    }

    schemes.value.set(newScheme.id, newScheme)
    saveSchemesToStorage()
    return newScheme
  }

  function getSchemeById(id: string): DesignScheme | undefined {
    return schemes.value.get(id)
  }

  function addFavoriteView(name: string, position: { x: number; y: number; z: number }, target: { x: number; y: number; z: number }, fov?: number): FavoriteView {
    const newView: FavoriteView = {
      id: generateViewId(),
      name,
      position: { ...position },
      target: { ...target },
      fov,
      createdAt: Date.now()
    }
    favoriteViews.value.push(newView)
    saveFavoritesToStorage()
    return newView
  }

  function removeFavoriteView(viewId: string): boolean {
    const index = favoriteViews.value.findIndex(v => v.id === viewId)
    if (index > -1) {
      favoriteViews.value.splice(index, 1)
      saveFavoritesToStorage()
      return true
    }
    return false
  }

  function renameFavoriteView(viewId: string, newName: string): boolean {
    const view = favoriteViews.value.find(v => v.id === viewId)
    if (view) {
      view.name = newName
      saveFavoritesToStorage()
      return true
    }
    return false
  }

  function getFavoriteViewById(viewId: string): FavoriteView | undefined {
    return favoriteViews.value.find(v => v.id === viewId)
  }

  function setExportConfig(config: Partial<ExportConfig>): void {
    exportConfig.value = { ...exportConfig.value, ...config }
    saveExportConfigToStorage()
  }

  function setWatermarkConfig(config: Partial<WatermarkConfig>): void {
    exportConfig.value.watermark = { ...exportConfig.value.watermark, ...config }
    saveExportConfigToStorage()
  }

  function resetExportConfig(): void {
    exportConfig.value = { ...defaultExportConfig }
    saveExportConfigToStorage()
  }

  return {
    schemes,
    currentSchemeId,
    favoriteViews,
    exportConfig,
    schemeList,
    templateSchemes,
    currentScheme,
    sortedFavoriteViews,
    initialize,
    createScheme,
    duplicateScheme,
    switchScheme,
    updateScheme,
    renameScheme,
    deleteScheme,
    saveCurrentScheme,
    setAsTemplate,
    createFromTemplate,
    getSchemeById,
    addFavoriteView,
    removeFavoriteView,
    renameFavoriteView,
    getFavoriteViewById,
    setExportConfig,
    setWatermarkConfig,
    resetExportConfig
  }
})
