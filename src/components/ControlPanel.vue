<template>
  <div class="control-panel" :class="{ collapsed }">
    <div class="panel-header" @click="toggleCollapse">
      <span class="panel-title">控制面板</span>
      <span class="collapse-icon">{{ collapsed ? '›' : '‹' }}</span>
    </div>

    <div class="panel-content" v-show="!collapsed">
      <div class="control-section">
        <div class="section-title">
          视角控制
          <button class="add-fav-btn" @click="$emit('saveFavorite')" title="收藏当前视角">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          </button>
        </div>
        <div class="btn-group">
          <button class="btn" @click="$emit('view', '全景视图')">全景</button>
          <button class="btn" @click="$emit('view', '俯视图')">俯视</button>
        </div>
        <div class="view-presets">
          <div 
            v-for="preset in viewPresets" 
            :key="preset.name"
            class="view-item"
            @click="$emit('view', preset.name)"
          >
            <span class="view-dot"></span>
            <span class="view-name">{{ preset.name }}</span>
          </div>
        </div>
        <div v-if="favoriteViews.length > 0" class="favorites-section">
          <div class="favorites-title">收藏视角</div>
          <div class="favorite-list">
            <div 
              v-for="view in favoriteViews" 
              :key="view.id"
              class="favorite-item"
              @click="$emit('goFavorite', view.id)"
            >
              <svg class="fav-icon" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
              <span class="fav-name">{{ view.name }}</span>
              <button class="fav-delete" @click.stop="$emit('deleteFavorite', view.id)" title="删除">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="control-section">
        <div class="section-title">巡检路线</div>
        <div class="route-list">
          <div 
            v-for="route in routes" 
            :key="route.id"
            class="route-item"
            :class="{ active: isInspecting && currentRoute === route.id }"
            @click="toggleInspection(route.id)"
          >
            <span class="route-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
            </span>
            <div class="route-info">
              <span class="route-name">{{ route.name }}</span>
              <span class="route-duration">{{ route.duration }}秒</span>
            </div>
            <span class="route-action">
              {{ isInspecting && currentRoute === route.id ? '停止' : '开始' }}
            </span>
          </div>
        </div>
      </div>

      <div class="control-section">
        <div class="section-title">显示模式</div>
        <div class="mode-toggle">
          <button 
            class="mode-btn" 
            :class="{ active: mode === 'orbit' }"
            @click="setMode('orbit')"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
            <span>轨道</span>
          </button>
          <button 
            class="mode-btn" 
            :class="{ active: mode === 'firstPerson' }"
            @click="setMode('firstPerson')"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
            <span>第一人称</span>
          </button>
        </div>
      </div>

      <div class="control-section">
        <div class="section-title">渲染质量</div>
        <div class="quality-selector">
          <button 
            v-for="q in qualities" 
            :key="q.value"
            class="quality-btn"
            :class="{ active: quality === q.value }"
            @click="setQuality(q.value)"
          >
            {{ q.label }}
          </button>
        </div>
      </div>

      <div class="control-section">
        <div class="section-title">工具</div>
        <div class="tool-buttons">
          <button class="tool-btn" @click="$emit('fullscreen')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M8 3H5a2 2 0 00-2 2v3m18 0V5a2 2 0 00-2-2h-3m0 18h3a2 2 0 002-2v-3M3 16v3a2 2 0 002 2h3"/>
            </svg>
            <span>全屏</span>
          </button>
          <button class="tool-btn" @click="$emit('screenshot')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
              <circle cx="12" cy="13" r="4"/>
            </svg>
            <span>截图</span>
          </button>
          <button class="tool-btn" @click="$emit('export')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            <span>导出</span>
          </button>
          <button class="tool-btn" :class="{ active: selectionMode }" @click="toggleSelection">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
            <span>框选</span>
          </button>
          <button class="tool-btn" @click="$emit('reset')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="1 4 1 10 7 10"/>
              <path d="M3.51 15a9 9 0 102.13-9.36L1 10"/>
            </svg>
            <span>重置</span>
          </button>
          <button class="tool-btn" @click="$emit('saveFavorite')" title="收藏当前视角">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
            <span>收藏</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useSceneStore } from '@/store/scene'
import { useSchemeStore } from '@/store/scheme'
import type { FavoriteView } from '@/types'

const store = useSceneStore()
const schemeStore = useSchemeStore()

const emit = defineEmits<{
  (e: 'view', name: string): void
  (e: 'inspection', routeId: string): void
  (e: 'stopInspection'): void
  (e: 'mode', mode: 'orbit' | 'firstPerson'): void
  (e: 'quality', quality: 'high' | 'medium' | 'low'): void
  (e: 'fullscreen'): void
  (e: 'screenshot'): void
  (e: 'selection'): void
  (e: 'reset'): void
  (e: 'saveFavorite'): void
  (e: 'goFavorite', viewId: string): void
  (e: 'deleteFavorite', viewId: string): void
  (e: 'export'): void
}>()

const collapsed = ref(false)
const mode = ref<'orbit' | 'firstPerson'>('orbit')
const quality = ref<'high' | 'medium' | 'low'>('high')
const selectionMode = ref(false)

const favoriteViews = computed<FavoriteView[]>(() => schemeStore.sortedFavoriteViews)

const viewPresets = [
  { name: '一号车间' },
  { name: '二号车间' },
  { name: '三号车间' },
  { name: '四号车间' },
  { name: '储罐区' },
  { name: '动力区' }
]

const routes = [
  { id: 'route-1', name: '主巡检路线', duration: 60 },
  { id: 'route-2', name: '车间巡检路线', duration: 45 },
  { id: 'route-3', name: '管线巡检路线', duration: 30 }
]

const qualities: Array<{ value: 'high' | 'medium' | 'low'; label: string }> = [
  { value: 'high', label: '高' },
  { value: 'medium', label: '中' },
  { value: 'low', label: '低' }
]

const isInspecting = computed(() => store.isInspecting)
const currentRoute = computed(() => store.currentInspectionRoute)

function toggleCollapse() {
  collapsed.value = !collapsed.value
}

function toggleInspection(routeId: string) {
  if (isInspecting.value && currentRoute.value === routeId) {
    emit('stopInspection')
  } else {
    emit('inspection', routeId)
  }
}

function setMode(m: 'orbit' | 'firstPerson') {
  mode.value = m
  emit('mode', m)
}

function setQuality(q: 'high' | 'medium' | 'low') {
  quality.value = q
  emit('quality', q)
}

function toggleSelection() {
  selectionMode.value = !selectionMode.value
  emit('selection')
}
</script>

<style scoped>
.control-panel {
  position: fixed;
  top: 80px;
  right: 20px;
  width: 240px;
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  backdrop-filter: blur(10px);
  z-index: 50;
  overflow: hidden;
  transition: all 0.3s ease;
}

.control-panel.collapsed {
  width: 120px;
}

.panel-header {
  padding: 12px 16px;
  background: linear-gradient(90deg, rgba(24, 144, 255, 0.2) 0%, transparent 100%);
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
  transition: transform 0.3s ease;
}

.panel-content {
  max-height: calc(100vh - 200px);
  overflow-y: auto;
}

.control-section {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.control-section:last-child {
  border-bottom: none;
}

.section-title {
  font-size: 12px;
  color: #8c8c8c;
  margin-bottom: 10px;
  font-weight: 500;
}

.btn-group {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

.btn {
  flex: 1;
  padding: 6px 12px;
  background: rgba(24, 144, 255, 0.15);
  border: 1px solid rgba(24, 144, 255, 0.3);
  border-radius: 4px;
  color: #91d5ff;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn:hover {
  background: rgba(24, 144, 255, 0.3);
}

.view-presets {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.view-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.view-item:hover {
  background: rgba(24, 144, 255, 0.1);
  border-color: rgba(24, 144, 255, 0.3);
}

.view-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--primary-color);
}

.view-name {
  font-size: 11px;
  color: #d9d9d9;
}

.route-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.route-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.route-item:hover {
  background: rgba(24, 144, 255, 0.1);
  border-color: rgba(24, 144, 255, 0.3);
}

.route-item.active {
  background: rgba(82, 196, 26, 0.15);
  border-color: rgba(82, 196, 26, 0.4);
}

.route-icon {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-color);
}

.route-icon svg {
  width: 18px;
  height: 18px;
}

.route-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.route-name {
  font-size: 12px;
  color: #fff;
  font-weight: 500;
}

.route-duration {
  font-size: 10px;
  color: #8c8c8c;
}

.route-action {
  font-size: 11px;
  color: var(--primary-color);
}

.mode-toggle {
  display: flex;
  gap: 4px;
  padding: 2px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
}

.mode-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: #8c8c8c;
  font-size: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.mode-btn.active {
  background: rgba(24, 144, 255, 0.2);
  color: #fff;
}

.mode-btn svg {
  width: 18px;
  height: 18px;
}

.quality-selector {
  display: flex;
  gap: 4px;
  padding: 2px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
}

.quality-btn {
  flex: 1;
  padding: 6px;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: #8c8c8c;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.quality-btn.active {
  background: rgba(24, 144, 255, 0.2);
  color: #fff;
}

.tool-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.tool-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 8px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 6px;
  color: #d9d9d9;
  font-size: 11px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tool-btn:hover {
  background: rgba(24, 144, 255, 0.1);
  border-color: rgba(24, 144, 255, 0.3);
  color: #fff;
}

.tool-btn.active {
  background: rgba(24, 144, 255, 0.2);
  border-color: rgba(24, 144, 255, 0.5);
  color: #fff;
}

.tool-btn svg {
  width: 18px;
  height: 18px;
}

.add-fav-btn {
  margin-left: auto;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: #8c8c8c;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.add-fav-btn:hover {
  color: #faad14;
  background: rgba(250, 173, 20, 0.1);
}

.add-fav-btn svg {
  width: 14px;
  height: 14px;
}

.favorites-section {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.favorites-title {
  font-size: 11px;
  color: #8c8c8c;
  margin-bottom: 8px;
  font-weight: 500;
}

.favorite-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 120px;
  overflow-y: auto;
}

.favorite-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.favorite-item:hover {
  background: rgba(250, 173, 20, 0.1);
  border-color: rgba(250, 173, 20, 0.3);
}

.fav-icon {
  width: 12px;
  height: 12px;
  color: #faad14;
  flex-shrink: 0;
}

.fav-name {
  flex: 1;
  font-size: 11px;
  color: #d9d9d9;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.fav-delete {
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: #8c8c8c;
  cursor: pointer;
  border-radius: 2px;
  opacity: 0;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.favorite-item:hover .fav-delete {
  opacity: 1;
}

.fav-delete:hover {
  color: #ff7875;
  background: rgba(245, 34, 45, 0.15);
}

.fav-delete svg {
  width: 10px;
  height: 10px;
}

.favorite-list::-webkit-scrollbar {
  width: 3px;
}

.favorite-list::-webkit-scrollbar-track {
  background: transparent;
}

.favorite-list::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
}

.section-title {
  display: flex;
  align-items: center;
}
</style>
