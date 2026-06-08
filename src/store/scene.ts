import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { DeviceData, PipelineData, WorkshopData, SceneLayer, CameraViewPreset, InspectionRoute, AlarmRecord, DeviceStatus, LayerCategory } from '@/types'

export const useSceneStore = defineStore('scene', () => {
  const devices = ref<Map<string, DeviceData>>(new Map())
  const pipelines = ref<Map<string, PipelineData>>(new Map())
  const workshops = ref<Map<string, WorkshopData>>(new Map())
  const layers = ref<Map<string, SceneLayer>>(new Map())
  const viewPresets = ref<CameraViewPreset[]>([])
  const inspectionRoutes = ref<InspectionRoute[]>([])
  const alarms = ref<AlarmRecord[]>([])
  const selectedDeviceId = ref<string | null>(null)
  const selectedDevices = ref<string[]>([])
  const isSelectionMode = ref(false)
  const isFirstPersonMode = ref(false)
  const currentViewPreset = ref<string | null>(null)
  const isInspecting = ref(false)
  const currentInspectionRoute = ref<string | null>(null)
  const networkStatus = ref<'online' | 'offline'>('online')
  const sceneLoaded = ref(false)
  const loadingProgress = ref(0)
  const fps = ref(60)

  const deviceList = computed(() => Array.from(devices.value.values()))
  const pipelineList = computed(() => Array.from(pipelines.value.values()))
  const workshopList = computed(() => Array.from(workshops.value.values()))
  const layerList = computed(() => Array.from(layers.value.values()))
  const selectedDevice = computed(() => selectedDeviceId.value ? devices.value.get(selectedDeviceId.value) : null)
  const alarmCount = computed(() => alarms.value.filter(a => !a.acknowledged).length)
  const criticalAlarmCount = computed(() => alarms.value.filter(a => a.level === 'alarm' && !a.acknowledged).length)

  const devicesByWorkshop = computed(() => {
    const map = new Map<string, DeviceData[]>()
    for (const device of devices.value.values()) {
      if (!map.has(device.workshop)) {
        map.set(device.workshop, [])
      }
      map.get(device.workshop)!.push(device)
    }
    return map
  })

  const devicesByStatus = computed(() => {
    const map = new Map<DeviceStatus, number>()
    map.set('normal', 0)
    map.set('warning', 0)
    map.set('alarm', 0)
    map.set('offline', 0)
    for (const device of devices.value.values()) {
      map.set(device.status, (map.get(device.status) || 0) + 1)
    }
    return map
  })

  function setDevice(id: string, data: DeviceData) {
    devices.value.set(id, data)
  }

  function updateDeviceStatus(id: string, status: DeviceStatus) {
    const device = devices.value.get(id)
    if (device) {
      device.status = status
      device.lastUpdate = Date.now()
    }
  }

  function updateDeviceMetric(id: string, metricName: string, value: number) {
    const device = devices.value.get(id)
    if (device) {
      const metric = device.metrics.find(m => m.name === metricName)
      if (metric) {
        metric.value = value
        device.lastUpdate = Date.now()
      }
    }
  }

  function setPipeline(id: string, data: PipelineData) {
    pipelines.value.set(id, data)
  }

  function setWorkshop(id: string, data: WorkshopData) {
    workshops.value.set(id, data)
  }

  function setLayer(id: string, data: SceneLayer) {
    layers.value.set(id, data)
  }

  function toggleLayerVisibility(id: string) {
    const layer = layers.value.get(id)
    if (layer) {
      layer.visible = !layer.visible
    }
  }

  function setLayerVisibleByCategory(category: LayerCategory, visible: boolean) {
    for (const layer of layers.value.values()) {
      if (layer.category === category) {
        layer.visible = visible
      }
    }
  }

  function selectDevice(id: string | null) {
    selectedDeviceId.value = id
  }

  function toggleDeviceSelection(id: string) {
    const index = selectedDevices.value.indexOf(id)
    if (index > -1) {
      selectedDevices.value.splice(index, 1)
    } else {
      selectedDevices.value.push(id)
    }
  }

  function clearSelection() {
    selectedDevices.value = []
    selectedDeviceId.value = null
  }

  function addAlarm(alarm: AlarmRecord) {
    alarms.value.unshift(alarm)
    if (alarms.value.length > 500) {
      alarms.value = alarms.value.slice(0, 500)
    }
  }

  function acknowledgeAlarm(id: string) {
    const alarm = alarms.value.find(a => a.id === id)
    if (alarm) {
      alarm.acknowledged = true
    }
  }

  function setNetworkStatus(status: 'online' | 'offline') {
    networkStatus.value = status
  }

  function setLoadingProgress(progress: number) {
    loadingProgress.value = progress
  }

  function setSceneLoaded(loaded: boolean) {
    sceneLoaded.value = loaded
  }

  function setFps(value: number) {
    fps.value = value
  }

  function setFirstPersonMode(enabled: boolean) {
    isFirstPersonMode.value = enabled
  }

  function startInspection(routeId: string) {
    currentInspectionRoute.value = routeId
    isInspecting.value = true
  }

  function stopInspection() {
    isInspecting.value = false
    currentInspectionRoute.value = null
  }

  return {
    devices,
    pipelines,
    workshops,
    layers,
    viewPresets,
    inspectionRoutes,
    alarms,
    selectedDeviceId,
    selectedDevices,
    isSelectionMode,
    isFirstPersonMode,
    currentViewPreset,
    isInspecting,
    currentInspectionRoute,
    networkStatus,
    sceneLoaded,
    loadingProgress,
    fps,
    deviceList,
    pipelineList,
    workshopList,
    layerList,
    selectedDevice,
    alarmCount,
    criticalAlarmCount,
    devicesByWorkshop,
    devicesByStatus,
    setDevice,
    updateDeviceStatus,
    updateDeviceMetric,
    setPipeline,
    setWorkshop,
    setLayer,
    toggleLayerVisibility,
    setLayerVisibleByCategory,
    selectDevice,
    toggleDeviceSelection,
    clearSelection,
    addAlarm,
    acknowledgeAlarm,
    setNetworkStatus,
    setLoadingProgress,
    setSceneLoaded,
    setFps,
    setFirstPersonMode,
    startInspection,
    stopInspection
  }
})
