export type DeviceStatus = 'normal' | 'warning' | 'alarm' | 'offline'

export type DeviceType = 'motor' | 'pump' | 'reactor' | 'tank' | 'compressor' | 'boiler' | 'valve' | 'sensor'

export type PipelineType = 'water' | 'steam' | 'gas' | 'oil' | 'electric'

export type LayerCategory = 'building' | 'equipment' | 'pipeline' | 'security' | 'terrain'

export interface Position3D {
  x: number
  y: number
  z: number
}

export interface DeviceData {
  id: string
  name: string
  type: DeviceType
  workshop: string
  position: Position3D
  status: DeviceStatus
  metrics: DeviceMetric[]
  lastUpdate: number
}

export interface DeviceMetric {
  name: string
  value: number
  unit: string
  range: [number, number]
  warningThreshold: number
  alarmThreshold: number
}

export interface PipelineData {
  id: string
  name: string
  type: PipelineType
  startPoint: Position3D
  endPoint: Position3D
  path: Position3D[]
  diameter: number
  flowRate: number
  pressure: number
  status: DeviceStatus
  nodes: PipelineNode[]
}

export interface PipelineNode {
  id: string
  name: string
  position: Position3D
  type: 'valve' | 'sensor' | 'junction' | 'pump'
  status: DeviceStatus
}

export interface WorkshopData {
  id: string
  name: string
  position: Position3D
  size: { width: number; height: number; depth: number }
  color: string
  devices: string[]
}

export interface CameraViewPreset {
  name: string
  position: Position3D
  target: Position3D
}

export interface InspectionRoute {
  id: string
  name: string
  points: Position3D[]
  duration: number
}

export interface AlarmRecord {
  id: string
  deviceId: string
  deviceName: string
  level: 'warning' | 'alarm'
  message: string
  timestamp: number
  acknowledged: boolean
}

export interface HistoryDataPoint {
  timestamp: number
  value: number
}

export interface SelectionBox {
  start: Position3D
  end: Position3D
}

export interface SceneLayer {
  id: string
  name: string
  category: LayerCategory
  visible: boolean
  objectIds: string[]
}
