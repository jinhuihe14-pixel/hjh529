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

export type StyleCategory = 'industrial' | 'modern' | 'minimalist' | 'tech' | 'warm' | 'cold'

export interface StylePack {
  id: string
  name: string
  description: string
  category: StyleCategory
  tags: string[]
  thumbnail?: string
  materials: StyleMaterial[]
  colorScheme: ColorScheme
  createdAt: number
  updatedAt: number
}

export interface StyleMaterial {
  id: string
  name: string
  color: number
  roughness: number
  metalness: number
  emissive?: number
  emissiveIntensity?: number
  transparent?: boolean
  opacity?: number
}

export interface ColorScheme {
  primary: number
  secondary: number
  accent: number
  background: number
  text: number
  warning: number
  danger: number
  success: number
}

export interface AssetModel {
  id: string
  name: string
  type: DeviceType | 'custom'
  category: string
  styleTags: string[]
  stylePackId?: string
  thumbnail?: string
  description?: string
  params: AssetModelParams
  createdAt: number
}

export interface AssetModelParams {
  color?: number
  size?: { x: number; y: number; z: number }
  roughness?: number
  metalness?: number
  [key: string]: any
}

export interface DesignScheme {
  id: string
  name: string
  description: string
  thumbnail?: string
  isTemplate: boolean
  isActive: boolean
  sceneState: SceneState
  createdAt: number
  updatedAt: number
}

export interface SceneState {
  devices: DeviceData[]
  pipelines: PipelineData[]
  workshops: WorkshopData[]
  layers: SceneLayer[]
  viewPresets: CameraViewPreset[]
  stylePackId?: string
  cameraPosition?: Position3D
  cameraTarget?: Position3D
}

export interface FavoriteView {
  id: string
  name: string
  position: Position3D
  target: Position3D
  fov?: number
  thumbnail?: string
  createdAt: number
}

export interface ExportConfig {
  format: 'png' | 'jpeg' | 'webp'
  quality: number
  width: number
  height: number
  watermark: WatermarkConfig
}

export interface WatermarkConfig {
  enabled: boolean
  text: string
  fontSize: number
  color: string
  opacity: number
  position: 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight' | 'center'
  offsetX: number
  offsetY: number
}

export type ExportSizePreset = 'original' | 'hd' | 'fullHd' | '4k' | 'custom'

export const EXPORT_SIZE_PRESETS: Record<ExportSizePreset, { width: number; height: number; label: string }> = {
  original: { width: 0, height: 0, label: '原始尺寸' },
  hd: { width: 1280, height: 720, label: 'HD (1280×720)' },
  fullHd: { width: 1920, height: 1080, label: 'Full HD (1920×1080)' },
  '4k': { width: 3840, height: 2160, label: '4K (3840×2160)' },
  custom: { width: 0, height: 0, label: '自定义' }
}

export const STYLE_CATEGORIES: { value: StyleCategory; label: string; color: string }[] = [
  { value: 'industrial', label: '工业风', color: '#fa8c16' },
  { value: 'modern', label: '现代风', color: '#1890ff' },
  { value: 'minimalist', label: '极简风', color: '#8c8c8c' },
  { value: 'tech', label: '科技风', color: '#722ed1' },
  { value: 'warm', label: '暖色调', color: '#f5222d' },
  { value: 'cold', label: '冷色调', color: '#13c2c2' }
]
