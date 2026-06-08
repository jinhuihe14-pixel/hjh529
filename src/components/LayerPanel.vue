<template>
  <div class="layer-panel" :class="{ collapsed }">
    <div class="panel-header" @click="toggleCollapse">
      <span class="panel-title">图层管理</span>
      <span class="collapse-icon">{{ collapsed ? '‹' : '›' }}</span>
    </div>

    <div class="panel-content" v-show="!collapsed">
      <div class="category-section">
        <div class="category-header" @click="toggleCategory('building')">
          <span class="category-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 12v.01M9 15v.01M9 18v.01"/>
            </svg>
          </span>
          <span class="category-name">建筑</span>
          <span class="toggle-switch" :class="{ on: buildingVisible }">
            <span class="toggle-thumb"></span>
          </span>
        </div>
      </div>

      <div class="category-section">
        <div class="category-header" @click="toggleCategory('equipment')">
          <span class="category-icon equipment">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/>
            </svg>
          </span>
          <span class="category-name">设备</span>
          <span class="toggle-switch" :class="{ on: equipmentVisible }">
            <span class="toggle-thumb"></span>
          </span>
        </div>
        <div class="sub-layers" v-show="equipmentVisible">
          <div 
            v-for="type in deviceTypes" 
            :key="type.value"
            class="sub-layer"
          >
            <label class="checkbox">
              <input type="checkbox" :checked="type.visible" @change="toggleDeviceType(type.value)" />
              <span class="checkmark"></span>
            </label>
            <span class="sub-layer-color" :style="{ background: type.color }"></span>
            <span class="sub-layer-name">{{ type.label }}</span>
            <span class="sub-layer-count">{{ type.count }}</span>
          </div>
        </div>
      </div>

      <div class="category-section">
        <div class="category-header" @click="toggleCategory('pipeline')">
          <span class="category-icon pipeline">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <circle cx="6" cy="12" r="2"/>
              <circle cx="18" cy="12" r="2"/>
              <line x1="12" y1="5" x2="12" y2="19"/>
              <circle cx="12" cy="6" r="2"/>
              <circle cx="12" cy="18" r="2"/>
            </svg>
          </span>
          <span class="category-name">管线</span>
          <span class="toggle-switch" :class="{ on: pipelineVisible }">
            <span class="toggle-thumb"></span>
          </span>
        </div>
        <div class="sub-layers" v-show="pipelineVisible">
          <div 
            v-for="type in pipelineTypes" 
            :key="type.value"
            class="sub-layer"
          >
            <label class="checkbox">
              <input type="checkbox" :checked="type.visible" @change="togglePipelineType(type.value)" />
              <span class="checkmark"></span>
            </label>
            <span class="sub-layer-color" :style="{ background: type.color }"></span>
            <span class="sub-layer-name">{{ type.label }}</span>
            <span class="sub-layer-count">{{ type.count }}</span>
          </div>
        </div>
      </div>

      <div class="category-section">
        <div class="category-header" @click="toggleCategory('security')">
          <span class="category-icon security">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </span>
          <span class="category-name">安防</span>
          <span class="toggle-switch" :class="{ on: securityVisible }">
            <span class="toggle-thumb"></span>
          </span>
        </div>
      </div>

      <div class="category-section">
        <div class="category-header" @click="toggleCategory('terrain')">
          <span class="category-icon terrain">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 21h22L12 2 1 21z"/>
            </svg>
          </span>
          <span class="category-name">地形</span>
          <span class="toggle-switch" :class="{ on: terrainVisible }">
            <span class="toggle-thumb"></span>
          </span>
        </div>
      </div>

      <div class="workshop-section">
        <div class="section-title">车间列表</div>
        <div class="workshop-list">
          <div 
            v-for="workshop in workshops" 
            :key="workshop.id"
            class="workshop-item"
            @click="$emit('focusWorkshop', workshop.id)"
          >
            <span class="workshop-indicator" :style="{ background: workshop.color }"></span>
            <span class="workshop-name">{{ workshop.name }}</span>
            <span class="workshop-count">{{ workshop.deviceCount }}台</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useSceneStore } from '@/store/scene'

const store = useSceneStore()

const emit = defineEmits<{
  (e: 'toggleLayer', category: string, visible: boolean): void
  (e: 'focusWorkshop', workshopId: string): void
}>()

const collapsed = ref(false)

const buildingVisible = ref(true)
const equipmentVisible = ref(true)
const pipelineVisible = ref(true)
const securityVisible = ref(true)
const terrainVisible = ref(true)

const deviceTypes = computed(() => {
  const types = [
    { value: 'motor', label: '电机', color: '#4a90d9', visible: true },
    { value: 'pump', label: '泵组', color: '#52c41a', visible: true },
    { value: 'reactor', label: '反应器', color: '#722ed1', visible: true },
    { value: 'tank', label: '储罐', color: '#fa8c16', visible: true },
    { value: 'compressor', label: '压缩机', color: '#13c2c2', visible: true },
    { value: 'boiler', label: '锅炉', color: '#f5222d', visible: true }
  ]
  
  const counts = new Map<string, number>()
  for (const device of store.deviceList) {
    counts.set(device.type, (counts.get(device.type) || 0) + 1)
  }
  
  return types.map(t => ({
    ...t,
    count: counts.get(t.value) || 0
  }))
})

const pipelineTypes = computed(() => {
  const types = [
    { value: 'water', label: '水管', color: '#1890ff', visible: true },
    { value: 'steam', label: '蒸汽', color: '#fa8c16', visible: true },
    { value: 'gas', label: '燃气', color: '#52c41a', visible: true },
    { value: 'oil', label: '油品', color: '#8b4513', visible: true },
    { value: 'electric', label: '电力', color: '#ffd700', visible: true }
  ]
  
  const counts = new Map<string, number>()
  for (const pipeline of store.pipelineList) {
    counts.set(pipeline.type, (counts.get(pipeline.type) || 0) + 1)
  }
  
  return types.map(t => ({
    ...t,
    count: counts.get(t.value) || 0
  }))
})

const workshops = computed(() => {
  return store.workshopList.map(w => ({
    id: w.id,
    name: w.name,
    color: w.color,
    deviceCount: store.devicesByWorkshop.get(w.id)?.length || 0
  }))
})

function toggleCollapse() {
  collapsed.value = !collapsed.value
}

function toggleCategory(category: string) {
  const map: Record<string, { value: boolean; setter: (v: boolean) => void }> = {
    building: { value: buildingVisible.value, setter: v => buildingVisible.value = v },
    equipment: { value: equipmentVisible.value, setter: v => equipmentVisible.value = v },
    pipeline: { value: pipelineVisible.value, setter: v => pipelineVisible.value = v },
    security: { value: securityVisible.value, setter: v => securityVisible.value = v },
    terrain: { value: terrainVisible.value, setter: v => terrainVisible.value = v }
  }
  
  const item = map[category]
  if (item) {
    item.setter(!item.value)
    emit('toggleLayer', category, !item.value)
  }
}

function toggleDeviceType(type: string) {
  // 实现子图层切换逻辑
}

function togglePipelineType(type: string) {
  // 实现管线子图层切换逻辑
}
</script>

<style scoped>
.layer-panel {
  position: fixed;
  top: 80px;
  left: 20px;
  width: 260px;
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  backdrop-filter: blur(10px);
  z-index: 50;
  overflow: hidden;
}

.panel-header {
  padding: 12px 16px;
  background: linear-gradient(270deg, rgba(24, 144, 255, 0.2) 0%, transparent 100%);
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

.collapse-icon {
  font-size: 20px;
  color: var(--primary-color);
}

.panel-content {
  max-height: calc(100vh - 200px);
  overflow-y: auto;
}

.category-section {
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.category-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.category-header:hover {
  background: rgba(255, 255, 255, 0.03);
}

.category-icon {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(24, 144, 255, 0.15);
  border-radius: 6px;
  color: var(--primary-color);
}

.category-icon svg {
  width: 16px;
  height: 16px;
}

.category-name {
  flex: 1;
  font-size: 13px;
  color: #fff;
  font-weight: 500;
}

.toggle-switch {
  position: relative;
  width: 36px;
  height: 18px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 9px;
  transition: background 0.2s ease;
}

.toggle-switch.on {
  background: var(--primary-color);
}

.toggle-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 14px;
  height: 14px;
  background: #fff;
  border-radius: 50%;
  transition: transform 0.2s ease;
}

.toggle-switch.on .toggle-thumb {
  transform: translateX(18px);
}

.sub-layers {
  padding: 0 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sub-layer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 4px;
}

.checkbox {
  position: relative;
  width: 14px;
  height: 14px;
  cursor: pointer;
}

.checkbox input {
  opacity: 0;
  width: 0;
  height: 0;
}

.checkmark {
  position: absolute;
  top: 0;
  left: 0;
  width: 14px;
  height: 14px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}

.checkbox input:checked + .checkmark {
  background: var(--primary-color);
  border-color: var(--primary-color);
}

.checkmark:after {
  content: "";
  position: absolute;
  display: none;
  left: 4px;
  top: 1px;
  width: 4px;
  height: 8px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.checkbox input:checked + .checkmark:after {
  display: block;
}

.sub-layer-color {
  width: 10px;
  height: 10px;
  border-radius: 2px;
}

.sub-layer-name {
  flex: 1;
  font-size: 12px;
  color: #d9d9d9;
}

.sub-layer-count {
  font-size: 11px;
  color: #8c8c8c;
}

.workshop-section {
  padding: 12px 16px;
}

.section-title {
  font-size: 12px;
  color: #8c8c8c;
  margin-bottom: 10px;
  font-weight: 500;
}

.workshop-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.workshop-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.workshop-item:hover {
  background: rgba(24, 144, 255, 0.1);
  border-color: rgba(24, 144, 255, 0.3);
}

.workshop-indicator {
  width: 4px;
  height: 16px;
  border-radius: 2px;
}

.workshop-name {
  flex: 1;
  font-size: 12px;
  color: #d9d9d9;
}

.workshop-count {
  font-size: 11px;
  color: #8c8c8c;
}
</style>
