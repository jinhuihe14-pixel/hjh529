<template>
  <div class="app-container">
    <LoadingScreen :progress="loadingProgress" :loaded="sceneLoaded" />
    
    <div id="scene-container" ref="sceneContainer" class="scene-container"></div>
    
    <TopBar />
    
    <AssetPanel
      @addAsset="handleAddAsset"
      @applyStyle="handleApplyStyle"
    />
    
    <SchemePanel
      @switchScheme="handleSwitchScheme"
      @createScheme="handleCreateScheme"
      @saveCurrent="handleSaveCurrentScheme"
      @renameScheme="handleRenameScheme"
      @deleteScheme="handleDeleteScheme"
      @duplicateScheme="handleDuplicateScheme"
      @setTemplate="handleSetTemplate"
    />
    
    <LayerPanel 
      @toggleLayer="handleToggleLayer"
      @focusWorkshop="handleFocusWorkshop"
    />
    
    <ControlPanel 
      @view="handleViewPreset"
      @inspection="handleStartInspection"
      @stopInspection="handleStopInspection"
      @mode="handleModeChange"
      @quality="handleQualityChange"
      @fullscreen="handleFullscreen"
      @screenshot="handleScreenshot"
      @selection="handleSelectionMode"
      @reset="handleResetView"
      @saveFavorite="handleSaveFavoriteView"
      @goFavorite="handleGoFavoriteView"
      @deleteFavorite="handleDeleteFavoriteView"
      @export="handleShowExportDialog"
    />
    
    <DeviceInfoPanel 
      v-if="selectedDevice"
      :device="selectedDevice"
      @close="handleCloseDevicePanel"
      @focus="handleFocusDevice"
      @history="handleDeviceHistory"
      @fault="handleDeviceFault"
    />
    
    <AlarmPanel @selectAlarm="handleSelectAlarm" />
    
    <ExportDialog
      :visible="showExportDialog"
      @close="showExportDialog = false"
      @export="handleExportImage"
      @update:config="handleUpdateExportConfig"
    />
    
    <div class="bottom-bar">
      <div class="stats-info">
        <span>对象数: {{ stats.objects }}</span>
        <span>三角面: {{ stats.triangles.toLocaleString() }}</span>
        <span>材质: {{ stats.textures }}</span>
      </div>
      <div class="controls-hint">
        <span>鼠标左键: 旋转</span>
        <span>滚轮: 缩放</span>
        <span>右键: 平移</span>
        <span>双击: 定位</span>
      </div>
    </div>

    <div v-if="showFirstPersonHint" class="first-person-hint">
      <div class="hint-content">
        <h3>第一人称模式</h3>
        <p>按 <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 移动</p>
        <p>按 <kbd>Shift</kbd> 加速</p>
        <p>按 <kbd>空格</kbd> 跳跃</p>
        <p>按 <kbd>ESC</kbd> 退出</p>
        <button class="btn-primary" @click="enterFirstPerson">进入</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, reactive } from 'vue'
import { useSceneStore } from '@/store/scene'
import { useSchemeStore } from '@/store/scheme'
import { SceneEngine } from '@/three/core/SceneEngine'
import { SceneBuilder } from '@/three/factory/SceneBuilder'
import { ViewController } from '@/three/interaction/ViewController'
import { SelectionTool } from '@/three/interaction/SelectionTool'
import { PipelineTopologyManager } from '@/three/pipeline/PipelineTopology'
import { DataSimulator } from '@/data/DataSimulator'
import { offlineCache } from '@/utils/offlineCache'
import { ExportManager } from '@/three/utils/ExportManager'
import { stylePackManager } from '@/assets/StylePackManager'

import TopBar from './components/TopBar.vue'
import LoadingScreen from './components/LoadingScreen.vue'
import AssetPanel from './components/AssetPanel.vue'
import SchemePanel from './components/SchemePanel.vue'
import LayerPanel from './components/LayerPanel.vue'
import ControlPanel from './components/ControlPanel.vue'
import DeviceInfoPanel from './components/DeviceInfoPanel.vue'
import AlarmPanel from './components/AlarmPanel.vue'
import ExportDialog from './components/ExportDialog.vue'
import type { ExportConfig, AssetModel } from '@/types'

const store = useSceneStore()
const schemeStore = useSchemeStore()

const sceneContainer = ref<HTMLElement | null>(null)
const sceneLoaded = ref(false)
const loadingProgress = ref(0)
const showFirstPersonHint = ref(false)
const selectionMode = ref(false)
const showExportDialog = ref(false)

const stats = reactive({
  objects: 0,
  triangles: 0,
  textures: 0
})

let sceneEngine: SceneEngine | null = null
let sceneBuilder: SceneBuilder | null = null
let viewController: ViewController | null = null
let selectionTool: SelectionTool | null = null
let topologyManager: PipelineTopologyManager | null = null
let dataSimulator: DataSimulator | null = null
let exportManager: ExportManager | null = null

const selectedDevice = computed(() => store.selectedDevice)

let fpsUpdateInterval: number | null = null

async function initScene() {
  if (!sceneContainer.value) return

  sceneEngine = new SceneEngine(sceneContainer.value)
  sceneBuilder = new SceneBuilder(sceneEngine)
  viewController = new ViewController(sceneEngine)
  selectionTool = new SelectionTool(sceneEngine)
  topologyManager = new PipelineTopologyManager(sceneBuilder)
  exportManager = new ExportManager(
    sceneEngine.renderer,
    sceneEngine.scene,
    sceneEngine.camera
  )

  await offlineCache.open()
  
  setupNetworkListeners()
  setupRaycasterEvents()

  await sceneBuilder.build()
  
  topologyManager.buildTopology()
  
  dataSimulator = new DataSimulator(sceneBuilder)
  dataSimulator.start()

  sceneEngine.start()
  
  const sceneStats = sceneEngine.getStats()
  stats.objects = sceneStats.objects
  stats.triangles = sceneStats.triangles
  stats.textures = sceneStats.textures

  sceneLoaded.value = true
  store.setSceneLoaded(true)
  
  schemeStore.initialize()

  startFpsMonitoring()
}

function setupNetworkListeners() {
  offlineCache.setOnStatusChange((online) => {
    store.setNetworkStatus(online ? 'online' : 'offline')
    
    if (online && dataSimulator) {
      dataSimulator.start()
    } else if (!online && dataSimulator) {
      dataSimulator.stop()
    }
  })
}

function setupRaycasterEvents() {
  if (!sceneEngine) return

  sceneEngine.raycaster.setOnClick((picked) => {
    if (selectionMode.value) return
    
    if (picked) {
      let targetObj = picked.object
      while (targetObj.parent && !targetObj.userData.deviceId) {
        targetObj = targetObj.parent
      }
      
      if (targetObj.userData.deviceId) {
        const deviceId = targetObj.userData.deviceId
        store.selectDevice(deviceId)
        sceneBuilder?.highlightDevice(deviceId, true)
      } else {
        store.selectDevice(null)
      }
    } else {
      store.selectDevice(null)
    }
  })
}

function startFpsMonitoring() {
  fpsUpdateInterval = window.setInterval(() => {
    if (sceneEngine) {
      store.setFps(Math.round(sceneEngine.animationLoop.getFps()))
    }
  }, 1000)

  sceneEngine?.animationLoop.setFpsCallback((fps) => {
    store.setFps(fps)
  })
}

function handleToggleLayer(category: string, visible: boolean) {
  if (sceneEngine) {
    sceneEngine.setCategoryVisible(category, visible)
  }
}

function handleFocusWorkshop(workshopId: string) {
  const workshop = store.workshops.get(workshopId)
  if (workshop && viewController) {
    viewController.goToPosition(
      {
        x: workshop.position.x + workshop.size.width * 0.8,
        y: workshop.size.height + 30,
        z: workshop.position.z + workshop.size.depth * 0.8
      },
      {
        x: workshop.position.x,
        y: workshop.size.height / 2,
        z: workshop.position.z
      },
      2
    )
  }
}

function handleViewPreset(name: string) {
  if (viewController) {
    viewController.goToView(name)
  }
}

function handleStartInspection(routeId: string) {
  if (viewController) {
    viewController.startInspection(routeId, () => {
      console.log('巡检完成')
    })
  }
}

function handleStopInspection() {
  if (viewController) {
    viewController.stopInspection()
  }
}

function handleModeChange(mode: 'orbit' | 'firstPerson') {
  if (mode === 'firstPerson') {
    showFirstPersonHint.value = true
  } else {
    sceneEngine?.setControlMode('orbit')
  }
}

function enterFirstPerson() {
  showFirstPersonHint.value = false
  sceneEngine?.setControlMode('firstPerson')
}

function handleQualityChange(quality: 'high' | 'medium' | 'low') {
  if (!sceneEngine) return
  
  switch (quality) {
    case 'high':
      sceneEngine.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      sceneEngine.setShadowsEnabled(true)
      break
    case 'medium':
      sceneEngine.setPixelRatio(1)
      sceneEngine.setShadowsEnabled(true)
      break
    case 'low':
      sceneEngine.setPixelRatio(0.75)
      sceneEngine.setShadowsEnabled(false)
      break
  }
}

function handleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

function handleScreenshot() {
  if (sceneEngine) {
    const dataUrl = sceneEngine.takeScreenshot()
    const link = document.createElement('a')
    link.download = `screenshot-${Date.now()}.png`
    link.href = dataUrl
    link.click()
  }
}

function handleSelectionMode() {
  selectionMode.value = !selectionMode.value
  if (sceneContainer.value) {
    sceneContainer.value.style.cursor = selectionMode.value ? 'crosshair' : 'default'
  }
}

function handleResetView() {
  if (viewController) {
    viewController.resetToDefault()
  }
}

function handleSaveFavoriteView() {
  if (viewController) {
    const name = `视角 ${schemeStore.favoriteViews.length + 1}`
    viewController.saveCurrentViewAsFavorite(name)
  }
}

function handleGoFavoriteView(viewId: string) {
  if (viewController) {
    viewController.goToFavoriteView(viewId)
  }
}

function handleDeleteFavoriteView(viewId: string) {
  schemeStore.removeFavoriteView(viewId)
}

function handleShowExportDialog() {
  showExportDialog.value = true
}

function handleUpdateExportConfig(config: Partial<ExportConfig>) {
  schemeStore.setExportConfig(config)
}

function handleExportImage() {
  if (exportManager) {
    try {
      exportManager.downloadImage(schemeStore.exportConfig)
      showExportDialog.value = false
    } catch (error) {
      console.error('导出失败:', error)
    }
  }
}

function handleAddAsset(asset: AssetModel) {
  console.log('添加素材:', asset)
}

function handleApplyStyle(stylePackId: string) {
  console.log('应用风格:', stylePackId)
}

function handleSwitchScheme(schemeId: string) {
  schemeStore.switchScheme(schemeId)
}

function handleCreateScheme(name: string) {
  schemeStore.createScheme(name)
}

function handleSaveCurrentScheme() {
  schemeStore.saveCurrentScheme()
}

function handleRenameScheme(schemeId: string, newName: string) {
  schemeStore.renameScheme(schemeId, newName)
}

function handleDeleteScheme(schemeId: string) {
  schemeStore.deleteScheme(schemeId)
}

function handleDuplicateScheme(schemeId: string) {
  schemeStore.duplicateScheme(schemeId)
}

function handleSetTemplate(schemeId: string, isTemplate: boolean) {
  schemeStore.setAsTemplate(schemeId, isTemplate)
}

function handleCloseDevicePanel() {
  store.selectDevice(null)
  if (sceneBuilder && store.selectedDeviceId) {
    sceneBuilder.highlightDevice(store.selectedDeviceId, false)
  }
}

function handleFocusDevice(deviceId: string) {
  if (viewController) {
    viewController.focusOnDevice(deviceId)
  }
}

function handleDeviceHistory(deviceId: string) {
  console.log('查看历史数据:', deviceId)
}

function handleDeviceFault(deviceId: string) {
  console.log('查看故障记录:', deviceId)
}

function handleSelectAlarm(alarm: any) {
  if (viewController) {
    viewController.focusOnDevice(alarm.deviceId)
  }
}

function handleMouseDown(e: MouseEvent) {
  if (selectionMode.value && e.button === 0 && selectionTool) {
    selectionTool.startSelection(e.clientX, e.clientY)
  }
}

function handleMouseMove(e: MouseEvent) {
  if (selectionMode.value && selectionTool && selectionTool.isSelectionActive()) {
    selectionTool.updateSelection(e.clientX, e.clientY)
  }
}

function handleMouseUp() {
  if (selectionMode.value && selectionTool) {
    const selected = selectionTool.endSelection()
    console.log('选中设备:', selected)
  }
}

onMounted(async () => {
  const unwatch = store.$subscribe((mutation, state) => {
    loadingProgress.value = state.loadingProgress
  })
  
  await initScene()

  if (sceneContainer.value) {
    sceneContainer.value.addEventListener('mousedown', handleMouseDown)
    sceneContainer.value.addEventListener('mousemove', handleMouseMove)
    sceneContainer.value.addEventListener('mouseup', handleMouseUp)
  }
})

onUnmounted(() => {
  if (fpsUpdateInterval) {
    clearInterval(fpsUpdateInterval)
  }

  if (sceneContainer.value) {
    sceneContainer.value.removeEventListener('mousedown', handleMouseDown)
    sceneContainer.value.removeEventListener('mousemove', handleMouseMove)
    sceneContainer.value.removeEventListener('mouseup', handleMouseUp)
  }

  dataSimulator?.dispose()
  sceneBuilder?.dispose()
  selectionTool?.dispose()
  sceneEngine?.dispose()
  offlineCache.close()
})
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  background: #0a1628;
}

.scene-container {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 36px;
  background: linear-gradient(0deg, rgba(10, 22, 40, 0.9) 0%, rgba(10, 22, 40, 0.6) 100%);
  border-top: 1px solid rgba(24, 144, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  z-index: 40;
  backdrop-filter: blur(5px);
}

.stats-info {
  display: flex;
  gap: 20px;
}

.stats-info span {
  font-size: 11px;
  color: #595959;
}

.controls-hint {
  display: flex;
  gap: 16px;
}

.controls-hint span {
  font-size: 11px;
  color: #595959;
}

.first-person-hint {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.hint-content {
  text-align: center;
  padding: 40px;
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: 12px;
}

.hint-content h3 {
  font-size: 20px;
  color: #fff;
  margin: 0 0 20px 0;
}

.hint-content p {
  font-size: 14px;
  color: #bfbfbf;
  margin: 10px 0;
}

.hint-content kbd {
  display: inline-block;
  padding: 4px 10px;
  margin: 0 4px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  font-family: monospace;
  font-size: 12px;
  color: #fff;
}

.btn-primary {
  margin-top: 20px;
  padding: 10px 32px;
  background: var(--primary-color);
  border: none;
  border-radius: 6px;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary:hover {
  background: #40a9ff;
}
</style>
