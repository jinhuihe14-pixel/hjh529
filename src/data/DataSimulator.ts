import type { DeviceData, DeviceMetric, DeviceStatus, HistoryDataPoint, AlarmRecord } from '@/types'
import { useSceneStore } from '@/store/scene'
import { SceneBuilder } from '@/three/factory/SceneBuilder'

export class DataSimulator {
  private store: ReturnType<typeof useSceneStore>
  private sceneBuilder: SceneBuilder
  private updateInterval: number = 2000
  private intervalId: number | null = null
  private running: boolean = false
  private deviceStates: Map<string, { baseValues: number[]; trends: number[]; noiseAmplitudes: number[] }> = new Map()
  private historyData: Map<string, Map<string, HistoryDataPoint[]>> = new Map()
  private maxHistoryPoints: number = 600
  private alarmProbability: number = 0.02
  private warningProbability: number = 0.05

  constructor(sceneBuilder: SceneBuilder) {
    this.store = useSceneStore()
    this.sceneBuilder = sceneBuilder
  }

  start(): void {
    if (this.running) return
    
    this.running = true
    this.initializeDeviceStates()
    
    this.intervalId = window.setInterval(() => {
      this.update()
    }, this.updateInterval)

    this.update()
  }

  stop(): void {
    this.running = false
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
  }

  setUpdateInterval(interval: number): void {
    this.updateInterval = interval
    if (this.running) {
      this.stop()
      this.start()
    }
  }

  private initializeDeviceStates(): void {
    for (const device of this.store.deviceList) {
      const baseValues: number[] = []
      const trends: number[] = []
      const noiseAmplitudes: number[] = []

      for (const metric of device.metrics) {
        const baseValue = metric.range[0] + (metric.range[1] - metric.range[0]) * (0.3 + Math.random() * 0.4)
        baseValues.push(baseValue)
        trends.push((Math.random() - 0.5) * (metric.range[1] - metric.range[0]) * 0.1)
        noiseAmplitudes.push((metric.range[1] - metric.range[0]) * 0.05)
      }

      this.deviceStates.set(device.id, { baseValues, trends, noiseAmplitudes })
      this.historyData.set(device.id, new Map())
      
      for (const metric of device.metrics) {
        this.historyData.get(device.id)!.set(metric.name, [])
      }
    }
  }

  private update(): void {
    if (this.store.networkStatus === 'offline') return

    const timestamp = Date.now()

    for (const device of this.store.deviceList) {
      this.updateDeviceMetrics(device, timestamp)
    }

    this.checkForAlarms()
    this.updatePipelineData(timestamp)
  }

  private updateDeviceMetrics(device: DeviceData, timestamp: number): void {
    const state = this.deviceStates.get(device.id)
    if (!state) return

    let hasWarning = false
    let hasAlarm = false

    for (let i = 0; i < device.metrics.length; i++) {
      const metric = device.metrics[i]
      const stateInfo = state.baseValues[i]
      const trend = state.trends[i]
      const noise = state.noiseAmplitudes[i]

      let newValue = stateInfo + trend * Math.sin(timestamp / 10000 + i) + (Math.random() - 0.5) * noise
      
      state.baseValues[i] += (Math.random() - 0.5) * noise * 0.1
      state.baseValues[i] = Math.max(metric.range[0], Math.min(metric.range[1], state.baseValues[i]))
      newValue = Math.max(metric.range[0], Math.min(metric.range[1], newValue))

      metric.value = Math.round(newValue * 100) / 100

      if (metric.value >= metric.alarmThreshold) {
        hasAlarm = true
      } else if (metric.value >= metric.warningThreshold) {
        hasWarning = true
      }

      const history = this.historyData.get(device.id)?.get(metric.name)
      if (history) {
        history.push({ timestamp, value: metric.value })
        if (history.length > this.maxHistoryPoints) {
          history.shift()
        }
      }
    }

    let newStatus: DeviceStatus = 'normal'
    if (hasAlarm) {
      newStatus = 'alarm'
    } else if (hasWarning) {
      newStatus = 'warning'
    }

    if (newStatus !== device.status) {
      this.store.updateDeviceStatus(device.id, newStatus)
      this.sceneBuilder.updateDeviceStatus(device.id, newStatus)

      if (newStatus === 'alarm' || newStatus === 'warning') {
        this.createAlarmRecord(device, newStatus)
      }
    }

    device.lastUpdate = timestamp
  }

  private createAlarmRecord(device: DeviceData, level: 'warning' | 'alarm'): void {
    const alarmMetric = device.metrics.find(m => 
      level === 'alarm' 
        ? m.value >= m.alarmThreshold 
        : m.value >= m.warningThreshold
    )

    if (alarmMetric) {
      const alarm: AlarmRecord = {
        id: `alarm-${Date.now()}-${device.id}`,
        deviceId: device.id,
        deviceName: device.name,
        level,
        message: `${device.name} - ${alarmMetric.name} 超过${level === 'alarm' ? '报警' : '预警'}阈值 (${alarmMetric.value}${alarmMetric.unit})`,
        timestamp: Date.now(),
        acknowledged: false
      }
      this.store.addAlarm(alarm)
    }
  }

  private checkForAlarms(): void {
    for (const device of this.store.deviceList) {
      if (device.status === 'normal' && Math.random() < this.warningProbability) {
        const randomMetric = device.metrics[Math.floor(Math.random() * device.metrics.length)]
        const warnValue = randomMetric.warningThreshold + Math.random() * (randomMetric.alarmThreshold - randomMetric.warningThreshold)
        randomMetric.value = Math.round(warnValue * 100) / 100
        
        this.store.updateDeviceStatus(device.id, 'warning')
        this.sceneBuilder.updateDeviceStatus(device.id, 'warning')
        this.createAlarmRecord(device, 'warning')
      }

      if ((device.status === 'normal' || device.status === 'warning') && Math.random() < this.alarmProbability) {
        const randomMetric = device.metrics[Math.floor(Math.random() * device.metrics.length)]
        const alarmValue = randomMetric.alarmThreshold + Math.random() * (randomMetric.range[1] - randomMetric.alarmThreshold) * 0.5
        randomMetric.value = Math.round(alarmValue * 100) / 100
        
        this.store.updateDeviceStatus(device.id, 'alarm')
        this.sceneBuilder.updateDeviceStatus(device.id, 'alarm')
        this.createAlarmRecord(device, 'alarm')
      }

      if ((device.status === 'warning' || device.status === 'alarm') && Math.random() < 0.3) {
        for (const metric of device.metrics) {
          const state = this.deviceStates.get(device.id)
          if (state) {
            const idx = device.metrics.indexOf(metric)
            state.baseValues[idx] = metric.range[0] + (metric.range[1] - metric.range[0]) * 0.4
            metric.value = state.baseValues[idx]
          }
        }
        this.store.updateDeviceStatus(device.id, 'normal')
        this.sceneBuilder.updateDeviceStatus(device.id, 'normal')
      }
    }
  }

  private updatePipelineData(timestamp: number): void {
    for (const pipeline of this.store.pipelineList) {
      pipeline.flowRate = Math.max(10, pipeline.flowRate + (Math.random() - 0.5) * 5)
      pipeline.pressure = Math.max(0.1, pipeline.pressure + (Math.random() - 0.5) * 0.1)
      
      pipeline.flowRate = Math.round(pipeline.flowRate * 10) / 10
      pipeline.pressure = Math.round(pipeline.pressure * 100) / 100
    }
  }

  getHistoryData(deviceId: string, metricName: string): HistoryDataPoint[] {
    return this.historyData.get(deviceId)?.get(metricName) || []
  }

  getHistoryDataForTimeRange(
    deviceId: string,
    metricName: string,
    startTime: number,
    endTime: number
  ): HistoryDataPoint[] {
    const allData = this.getHistoryData(deviceId, metricName)
    return allData.filter(d => d.timestamp >= startTime && d.timestamp <= endTime)
  }

  getDeviceMetricValue(deviceId: string, metricName: string): number | null {
    const device = this.store.devices.get(deviceId)
    if (!device) return null
    const metric = device.metrics.find(m => m.name === metricName)
    return metric ? metric.value : null
  }

  triggerAlarm(deviceId: string, level: 'warning' | 'alarm'): void {
    const device = this.store.devices.get(deviceId)
    if (!device) return

    for (const metric of device.metrics) {
      if (level === 'alarm') {
        metric.value = metric.alarmThreshold + Math.random() * (metric.range[1] - metric.alarmThreshold) * 0.3
      } else {
        metric.value = metric.warningThreshold + Math.random() * (metric.alarmThreshold - metric.warningThreshold)
      }
      metric.value = Math.round(metric.value * 100) / 100
    }

    this.store.updateDeviceStatus(deviceId, level)
    this.sceneBuilder.updateDeviceStatus(deviceId, level)
    this.createAlarmRecord(device, level)
  }

  resetDevice(deviceId: string): void {
    const device = this.store.devices.get(deviceId)
    const state = this.deviceStates.get(deviceId)
    if (!device || !state) return

    for (let i = 0; i < device.metrics.length; i++) {
      const metric = device.metrics[i]
      state.baseValues[i] = metric.range[0] + (metric.range[1] - metric.range[0]) * 0.4
      metric.value = state.baseValues[i]
    }

    this.store.updateDeviceStatus(deviceId, 'normal')
    this.sceneBuilder.updateDeviceStatus(deviceId, 'normal')
  }

  isRunning(): boolean {
    return this.running
  }

  dispose(): void {
    this.stop()
    this.deviceStates.clear()
    this.historyData.clear()
  }
}
