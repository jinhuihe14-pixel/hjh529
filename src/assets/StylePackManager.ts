import type { StylePack, StyleCategory, AssetModel, StyleMaterial, ColorScheme, DeviceType } from '@/types'

function generateId(): string {
  return `style-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

function createStyleMaterial(
  id: string,
  name: string,
  color: number,
  roughness: number = 0.5,
  metalness: number = 0.5,
  emissive?: number,
  emissiveIntensity: number = 0
): StyleMaterial {
  return {
    id,
    name,
    color,
    roughness,
    metalness,
    emissive,
    emissiveIntensity
  }
}

const industrialMaterials: StyleMaterial[] = [
  createStyleMaterial('ind-body', '设备主体', 0x4a5568, 0.7, 0.3),
  createStyleMaterial('ind-metal', '金属部件', 0x718096, 0.4, 0.7),
  createStyleMaterial('ind-accent', '强调色', 0xdd6b20, 0.6, 0.4),
  createStyleMaterial('ind-pipe', '管线', 0x2d3748, 0.8, 0.2),
  createStyleMaterial('ind-warning', '警示色', 0xe53e3e, 0.5, 0.3, 0xe53e3e, 0.3)
]

const modernMaterials: StyleMaterial[] = [
  createStyleMaterial('mod-body', '设备主体', 0x3182ce, 0.4, 0.6),
  createStyleMaterial('mod-metal', '金属部件', 0x4299e1, 0.3, 0.8),
  createStyleMaterial('mod-accent', '强调色', 0x38b2ac, 0.5, 0.5),
  createStyleMaterial('mod-pipe', '管线', 0x2c5282, 0.6, 0.4),
  createStyleMaterial('mod-warning', '警示色', 0xed8936, 0.4, 0.5, 0xed8936, 0.2)
]

const minimalistMaterials: StyleMaterial[] = [
  createStyleMaterial('min-body', '设备主体', 0xf7fafc, 0.3, 0.2),
  createStyleMaterial('min-metal', '金属部件', 0xe2e8f0, 0.2, 0.3),
  createStyleMaterial('min-accent', '强调色', 0x4a5568, 0.4, 0.3),
  createStyleMaterial('min-pipe', '管线', 0xcbd5e0, 0.3, 0.2),
  createStyleMaterial('min-warning', '警示色', 0xe53e3e, 0.5, 0.3, 0xe53e3e, 0.2)
]

const techMaterials: StyleMaterial[] = [
  createStyleMaterial('tech-body', '设备主体', 0x553c9a, 0.3, 0.7),
  createStyleMaterial('tech-metal', '金属部件', 0x805ad5, 0.2, 0.9),
  createStyleMaterial('tech-accent', '强调色', 0x00b5d8, 0.4, 0.6),
  createStyleMaterial('tech-pipe', '管线', 0x44337a, 0.5, 0.5),
  createStyleMaterial('tech-warning', '警示色', 0xf6e05e, 0.3, 0.5, 0xf6e05e, 0.4)
]

const warmMaterials: StyleMaterial[] = [
  createStyleMaterial('warm-body', '设备主体', 0xc05621, 0.6, 0.4),
  createStyleMaterial('warm-metal', '金属部件', 0xdd6b20, 0.5, 0.6),
  createStyleMaterial('warm-accent', '强调色', 0xd69e2e, 0.5, 0.5),
  createStyleMaterial('warm-pipe', '管线', 0x9c4221, 0.7, 0.3),
  createStyleMaterial('warm-warning', '警示色', 0xe53e3e, 0.5, 0.4, 0xe53e3e, 0.3)
]

const coldMaterials: StyleMaterial[] = [
  createStyleMaterial('cold-body', '设备主体', 0x2c7a7b, 0.5, 0.5),
  createStyleMaterial('cold-metal', '金属部件', 0x319795, 0.4, 0.7),
  createStyleMaterial('cold-accent', '强调色', 0x4fd1c5, 0.3, 0.6),
  createStyleMaterial('cold-pipe', '管线', 0x234e52, 0.6, 0.4),
  createStyleMaterial('cold-warning', '警示色', 0xe53e3e, 0.5, 0.3, 0xe53e3e, 0.2)
]

const defaultColorScheme: ColorScheme = {
  primary: 0x1890ff,
  secondary: 0x722ed1,
  accent: 0x13c2c2,
  background: 0x0a1628,
  text: 0xffffff,
  warning: 0xfaad14,
  danger: 0xf5222d,
  success: 0x52c41a
}

function createColorSchemeFromMaterials(materials: StyleMaterial[]): ColorScheme {
  return {
    ...defaultColorScheme,
    primary: materials[0]?.color || defaultColorScheme.primary,
    secondary: materials[2]?.color || defaultColorScheme.secondary
  }
}

function createStylePack(
  id: string,
  name: string,
  description: string,
  category: StyleCategory,
  tags: string[],
  materials: StyleMaterial[]
): StylePack {
  const now = Date.now()
  return {
    id,
    name,
    description,
    category,
    tags,
    materials,
    colorScheme: createColorSchemeFromMaterials(materials),
    createdAt: now,
    updatedAt: now
  }
}

const defaultStylePacks: StylePack[] = [
  createStylePack(
    'pack-industrial-classic',
    '经典工业风',
    '传统工业风格，金属质感强烈，适合重工业场景',
    'industrial',
    ['工业', '金属', '传统', '重型'],
    industrialMaterials
  ),
  createStylePack(
    'pack-modern-blue',
    '现代蓝调',
    '现代化蓝色系风格，清爽科技感十足',
    'modern',
    ['现代', '蓝色', '科技', '清爽'],
    modernMaterials
  ),
  createStylePack(
    'pack-minimalist-white',
    '极简白',
    '极简白色风格，干净简洁，突出设备本身',
    'minimalist',
    ['极简', '白色', '简洁', '干净'],
    minimalistMaterials
  ),
  createStylePack(
    'pack-tech-purple',
    '科技紫',
    '未来科技风格，紫色主调配霓虹效果',
    'tech',
    ['科技', '紫色', '未来', '霓虹'],
    techMaterials
  ),
  createStylePack(
    'pack-warm-orange',
    '暖阳橙',
    '暖色调橙色系，温暖舒适的视觉体验',
    'warm',
    ['暖色', '橙色', '温暖', '舒适'],
    warmMaterials
  ),
  createStylePack(
    'pack-cold-cyan',
    '冷峻青',
    '冷色调青绿色，专业冷静的视觉效果',
    'cold',
    ['冷色', '青色', '冷静', '专业'],
    coldMaterials
  )
]

function createAssetModel(
  id: string,
  name: string,
  type: DeviceType | 'custom',
  category: string,
  styleTags: string[],
  params: Record<string, any> = {}
): AssetModel {
  return {
    id,
    name,
    type,
    category,
    styleTags,
    params,
    createdAt: Date.now()
  }
}

const defaultAssetModels: AssetModel[] = [
  createAssetModel('asset-motor-1', '标准电机', 'motor', '动力设备', ['工业', '标准'], { color: 0x4a90d9, size: { x: 1, y: 1, z: 1 } }),
  createAssetModel('asset-motor-2', '高效电机', 'motor', '动力设备', ['现代', '高效'], { color: 0x3182ce, size: { x: 0.9, y: 0.9, z: 0.9 } }),
  createAssetModel('asset-motor-3', '重型电机', 'motor', '动力设备', ['工业', '重型'], { color: 0x4a5568, size: { x: 1.3, y: 1.3, z: 1.3 } }),
  createAssetModel('asset-pump-1', '离心泵', 'pump', '流体设备', ['工业', '标准'], { color: 0x52c41a, size: { x: 1, y: 1, z: 1 } }),
  createAssetModel('asset-pump-2', '高压泵', 'pump', '流体设备', ['工业', '高压'], { color: 0x38a169, size: { x: 1.1, y: 1.1, z: 1.1 } }),
  createAssetModel('asset-reactor-1', '搅拌反应器', 'reactor', '反应设备', ['工业', '标准'], { color: 0x722ed1, size: { x: 1, y: 1, z: 1 } }),
  createAssetModel('asset-reactor-2', '高压反应器', 'reactor', '反应设备', ['工业', '高压'], { color: 0x805ad5, size: { x: 1.2, y: 1.2, z: 1.2 } }),
  createAssetModel('asset-tank-1', '立式储罐', 'tank', '储存设备', ['工业', '标准'], { color: 0xfa8c16, size: { x: 1, y: 1, z: 1 } }),
  createAssetModel('asset-tank-2', '保温储罐', 'tank', '储存设备', ['工业', '保温'], { color: 0xdd6b20, size: { x: 1.1, y: 1.1, z: 1.1 } }),
  createAssetModel('asset-compressor-1', '空气压缩机', 'compressor', '动力设备', ['工业', '标准'], { color: 0x13c2c2, size: { x: 1, y: 1, z: 1 } }),
  createAssetModel('asset-boiler-1', '蒸汽锅炉', 'boiler', '热能设备', ['工业', '标准'], { color: 0xf5222d, size: { x: 1, y: 1, z: 1 } }),
  createAssetModel('asset-valve-1', '球阀', 'valve', '控制设备', ['工业', '标准'], { color: 0xeb2f96, size: { x: 1, y: 1, z: 1 } }),
  createAssetModel('asset-valve-2', '闸阀', 'valve', '控制设备', ['工业', '重型'], { color: 0xd53f8c, size: { x: 1.2, y: 1.2, z: 1.2 } }),
  createAssetModel('asset-sensor-1', '温度传感器', 'sensor', '检测设备', ['现代', '精准'], { color: 0xa0d911, size: { x: 1, y: 1, z: 1 } }),
  createAssetModel('asset-sensor-2', '压力传感器', 'sensor', '检测设备', ['现代', '精准'], { color: 0x7cb305, size: { x: 1, y: 1, z: 1 } }),
  createAssetModel('asset-conveyor', '传送带', 'custom', '物流设备', ['现代', '物流'], { color: 0x8c8c8c, size: { x: 3, y: 0.5, z: 1 } }),
  createAssetModel('asset-rack', '货架', 'custom', '仓储设备', ['工业', '仓储'], { color: 0xbfbfbf, size: { x: 2, y: 3, z: 1 } }),
  createAssetModel('asset-workbench', '工作台', 'custom', '辅助设备', ['工业', '车间'], { color: 0x8c8c8c, size: { x: 2, y: 1, z: 1 } })
]

export class StylePackManager {
  private stylePacks: Map<string, StylePack> = new Map()
  private assetModels: Map<string, AssetModel> = new Map()
  private activeStylePackId: string | null = null

  constructor() {
    this.initializeDefaults()
  }

  private initializeDefaults(): void {
    for (const pack of defaultStylePacks) {
      this.stylePacks.set(pack.id, pack)
    }
    for (const asset of defaultAssetModels) {
      this.assetModels.set(asset.id, asset)
    }
    if (defaultStylePacks.length > 0) {
      this.activeStylePackId = defaultStylePacks[0].id
    }
  }

  getAllStylePacks(): StylePack[] {
    return Array.from(this.stylePacks.values())
  }

  getStylePackById(id: string): StylePack | undefined {
    return this.stylePacks.get(id)
  }

  getStylePacksByCategory(category: StyleCategory): StylePack[] {
    return this.getAllStylePacks().filter(pack => pack.category === category)
  }

  getStylePacksByTags(tags: string[]): StylePack[] {
    if (tags.length === 0) return this.getAllStylePacks()
    return this.getAllStylePacks().filter(pack =>
      tags.some(tag => pack.tags.includes(tag))
    )
  }

  searchStylePacks(keyword: string): StylePack[] {
    const lowerKeyword = keyword.toLowerCase()
    return this.getAllStylePacks().filter(pack =>
      pack.name.toLowerCase().includes(lowerKeyword) ||
      pack.description.toLowerCase().includes(lowerKeyword) ||
      pack.tags.some(tag => tag.toLowerCase().includes(lowerKeyword))
    )
  }

  getActiveStylePack(): StylePack | undefined {
    return this.activeStylePackId ? this.stylePacks.get(this.activeStylePackId) : undefined
  }

  setActiveStylePack(id: string): boolean {
    if (this.stylePacks.has(id)) {
      this.activeStylePackId = id
      return true
    }
    return false
  }

  addStylePack(pack: Omit<StylePack, 'id' | 'createdAt' | 'updatedAt'>): StylePack {
    const id = generateId()
    const now = Date.now()
    const newPack: StylePack = {
      ...pack,
      id,
      createdAt: now,
      updatedAt: now
    }
    this.stylePacks.set(id, newPack)
    return newPack
  }

  updateStylePack(id: string, updates: Partial<StylePack>): StylePack | undefined {
    const pack = this.stylePacks.get(id)
    if (!pack) return undefined

    const updatedPack: StylePack = {
      ...pack,
      ...updates,
      id,
      updatedAt: Date.now()
    }
    this.stylePacks.set(id, updatedPack)
    return updatedPack
  }

  deleteStylePack(id: string): boolean {
    if (this.activeStylePackId === id) {
      const packs = this.getAllStylePacks()
      this.activeStylePackId = packs.length > 1 ? (packs[0].id === id ? packs[1].id : packs[0].id) : null
    }
    return this.stylePacks.delete(id)
  }

  getAllAssetModels(): AssetModel[] {
    return Array.from(this.assetModels.values())
  }

  getAssetModelById(id: string): AssetModel | undefined {
    return this.assetModels.get(id)
  }

  getAssetModelsByCategory(category: string): AssetModel[] {
    return this.getAllAssetModels().filter(asset => asset.category === category)
  }

  getAssetModelsByStyleTags(tags: string[]): AssetModel[] {
    if (tags.length === 0) return this.getAllAssetModels()
    return this.getAllAssetModels().filter(asset =>
      tags.some(tag => asset.styleTags.includes(tag))
    )
  }

  getAssetModelsByStylePack(packId: string): AssetModel[] {
    return this.getAllAssetModels().filter(asset => asset.stylePackId === packId)
  }

  searchAssetModels(keyword: string): AssetModel[] {
    const lowerKeyword = keyword.toLowerCase()
    return this.getAllAssetModels().filter(asset =>
      asset.name.toLowerCase().includes(lowerKeyword) ||
      asset.styleTags.some(tag => tag.toLowerCase().includes(lowerKeyword)) ||
      asset.description?.toLowerCase().includes(lowerKeyword)
    )
  }

  addAssetModel(asset: Omit<AssetModel, 'id' | 'createdAt'>): AssetModel {
    const id = `asset-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const newAsset: AssetModel = {
      ...asset,
      id,
      createdAt: Date.now()
    }
    this.assetModels.set(id, newAsset)
    return newAsset
  }

  updateAssetModel(id: string, updates: Partial<AssetModel>): AssetModel | undefined {
    const asset = this.assetModels.get(id)
    if (!asset) return undefined

    const updatedAsset: AssetModel = {
      ...asset,
      ...updates,
      id
    }
    this.assetModels.set(id, updatedAsset)
    return updatedAsset
  }

  deleteAssetModel(id: string): boolean {
    return this.assetModels.delete(id)
  }

  getAllStyleTags(): string[] {
    const tags = new Set<string>()
    for (const pack of this.stylePacks.values()) {
      pack.tags.forEach(tag => tags.add(tag))
    }
    for (const asset of this.assetModels.values()) {
      asset.styleTags.forEach(tag => tags.add(tag))
    }
    return Array.from(tags)
  }

  getAssetCategories(): string[] {
    const categories = new Set<string>()
    for (const asset of this.assetModels.values()) {
      categories.add(asset.category)
    }
    return Array.from(categories)
  }
}

export const stylePackManager = new StylePackManager()
