<template>
  <div class="asset-panel" :class="{ collapsed }">
    <div class="panel-header" @click="toggleCollapse">
      <span class="panel-title">素材库</span>
      <span class="collapse-icon">{{ collapsed ? '‹' : '›' }}</span>
    </div>

    <div class="panel-content" v-show="!collapsed">
      <div class="search-section">
        <div class="search-box">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input 
            type="text" 
            v-model="searchKeyword" 
            class="search-input" 
            placeholder="搜索素材..."
          />
        </div>
      </div>

      <div class="section">
        <div class="section-title">风格分类</div>
        <div class="style-tags">
          <span 
            v-for="cat in STYLE_CATEGORIES" 
            :key="cat.value"
            class="style-tag"
            :class="{ active: selectedStyleCategory === cat.value }"
            :style="{ '--tag-color': cat.color }"
            @click="selectStyleCategory(cat.value)"
          >
            {{ cat.label }}
          </span>
        </div>
      </div>

      <div class="section">
        <div class="section-title">风格包</div>
        <div class="style-pack-grid">
          <div 
            v-for="pack in stylePacks" 
            :key="pack.id"
            class="style-pack-item"
            :class="{ active: activePackId === pack.id }"
            @click="selectStylePack(pack.id)"
          >
            <div class="pack-preview">
              <div 
                v-for="(mat, idx) in pack.materials.slice(0, 3)" 
                :key="mat.id"
                class="pack-color"
                :style="{ backgroundColor: '#' + mat.color.toString(16).padStart(6, '0') }"
              ></div>
            </div>
            <span class="pack-name">{{ pack.name }}</span>
          </div>
        </div>
        <button 
          v-if="activePackId" 
          class="apply-btn"
          @click="applyStylePack"
        >
          应用当前风格
        </button>
      </div>

      <div class="section">
        <div class="section-title">素材分类</div>
        <div class="asset-categories">
          <span 
            v-for="cat in assetCategories" 
            :key="cat"
            class="asset-category-tag"
            :class="{ active: selectedAssetCategory === cat }"
            @click="selectAssetCategory(cat)"
          >
            {{ cat }}
          </span>
        </div>
      </div>

      <div class="section">
        <div class="section-title">
          素材列表
          <span class="asset-count">({{ filteredAssets.length }})</span>
        </div>
        <div class="asset-list">
          <div 
            v-for="asset in filteredAssets" 
            :key="asset.id"
            class="asset-item"
            draggable="true"
            @dragstart="handleDragStart($event, asset)"
            @click="handleAssetClick(asset)"
          >
            <div class="asset-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
            </div>
            <div class="asset-info">
              <span class="asset-name">{{ asset.name }}</span>
              <span class="asset-type">{{ asset.category }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { stylePackManager } from '@/assets/StylePackManager'
import { STYLE_CATEGORIES, type AssetModel, type StyleCategory } from '@/types'

const emit = defineEmits<{
  (e: 'addAsset', asset: AssetModel): void
  (e: 'applyStyle', packId: string): void
}>()

const collapsed = ref(true)
const searchKeyword = ref('')
const selectedStyleCategory = ref<StyleCategory | null>(null)
const selectedAssetCategory = ref<string | null>(null)
const activePackId = ref<string | null>(stylePackManager.getActiveStylePack()?.id || null)

const stylePacks = computed(() => stylePackManager.getAllStylePacks())

const assetCategories = computed(() => {
  const categories = new Set<string>()
  for (const asset of stylePackManager.getAllAssetModels()) {
    categories.add(asset.category)
  }
  return Array.from(categories)
})

const filteredAssets = computed(() => {
  let assets = stylePackManager.getAllAssetModels()

  if (searchKeyword.value) {
    assets = stylePackManager.searchAssetModels(searchKeyword.value)
  }

  if (selectedStyleCategory.value) {
    const categoryStyleTags = STYLE_CATEGORIES.find(c => c.value === selectedStyleCategory.value)
    if (categoryStyleTags) {
      const stylePack = stylePackManager.getStylePacksByCategory(selectedStyleCategory.value)[0]
      if (stylePack) {
        assets = assets.filter(asset => 
          asset.styleTags.some(tag => stylePack.tags.includes(tag))
        )
      }
    }
  }

  if (selectedAssetCategory.value) {
    assets = assets.filter(asset => asset.category === selectedAssetCategory.value)
  }

  return assets
})

function toggleCollapse() {
  collapsed.value = !collapsed.value
}

function selectStyleCategory(category: StyleCategory) {
  selectedStyleCategory.value = selectedStyleCategory.value === category ? null : category
}

function selectAssetCategory(category: string) {
  selectedAssetCategory.value = selectedAssetCategory.value === category ? null : category
}

function selectStylePack(packId: string) {
  activePackId.value = packId
}

function applyStylePack() {
  if (activePackId.value) {
    stylePackManager.setActiveStylePack(activePackId.value)
    emit('applyStyle', activePackId.value)
  }
}

function handleDragStart(event: DragEvent, asset: AssetModel) {
  if (event.dataTransfer) {
    event.dataTransfer.setData('application/json', JSON.stringify(asset))
    event.dataTransfer.effectAllowed = 'copy'
  }
}

function handleAssetClick(asset: AssetModel) {
  emit('addAsset', asset)
}
</script>

<style scoped>
.asset-panel {
  position: fixed;
  top: 80px;
  left: 20px;
  width: 280px;
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  backdrop-filter: blur(10px);
  z-index: 50;
  overflow: hidden;
  transition: all 0.3s ease;
}

.asset-panel.collapsed {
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

.panel-content::-webkit-scrollbar {
  width: 4px;
}

.panel-content::-webkit-scrollbar-track {
  background: transparent;
}

.panel-content::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
}

.panel-content::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}

.search-section {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  transition: all 0.2s ease;
}

.search-box:focus-within {
  border-color: var(--primary-color);
  background: rgba(24, 144, 255, 0.1);
}

.search-icon {
  width: 14px;
  height: 14px;
  color: #8c8c8c;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #fff;
  font-size: 12px;
}

.search-input::placeholder {
  color: #595959;
}

.section {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.section:last-child {
  border-bottom: none;
}

.section-title {
  font-size: 12px;
  color: #8c8c8c;
  margin-bottom: 10px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
}

.asset-count {
  color: #595959;
  font-weight: 400;
}

.style-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.style-tag {
  padding: 4px 10px;
  font-size: 11px;
  color: #8c8c8c;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.style-tag:hover {
  border-color: var(--tag-color, var(--primary-color));
  color: #fff;
}

.style-tag.active {
  background: color-mix(in srgb, var(--tag-color, var(--primary-color)) 20%, transparent);
  border-color: var(--tag-color, var(--primary-color));
  color: #fff;
}

.style-pack-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 10px;
}

.style-pack-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 8px 6px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.style-pack-item:hover {
  background: rgba(24, 144, 255, 0.1);
  border-color: rgba(24, 144, 255, 0.3);
}

.style-pack-item.active {
  background: rgba(24, 144, 255, 0.15);
  border-color: var(--primary-color);
}

.pack-preview {
  display: flex;
  gap: 2px;
  width: 100%;
  height: 24px;
  border-radius: 3px;
  overflow: hidden;
}

.pack-color {
  flex: 1;
  height: 100%;
}

.pack-name {
  font-size: 10px;
  color: #d9d9d9;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
}

.apply-btn {
  width: 100%;
  padding: 8px;
  background: rgba(24, 144, 255, 0.2);
  border: 1px solid rgba(24, 144, 255, 0.4);
  border-radius: 4px;
  color: #91d5ff;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.apply-btn:hover {
  background: rgba(24, 144, 255, 0.3);
  border-color: var(--primary-color);
  color: #fff;
}

.asset-categories {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.asset-category-tag {
  padding: 4px 10px;
  font-size: 11px;
  color: #8c8c8c;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.asset-category-tag:hover {
  background: rgba(24, 144, 255, 0.15);
  border-color: rgba(24, 144, 255, 0.4);
  color: #fff;
}

.asset-category-tag.active {
  background: rgba(24, 144, 255, 0.2);
  border-color: var(--primary-color);
  color: #91d5ff;
}

.asset-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.asset-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 12px 8px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 6px;
  cursor: grab;
  transition: all 0.2s ease;
}

.asset-item:hover {
  background: rgba(24, 144, 255, 0.1);
  border-color: rgba(24, 144, 255, 0.3);
  transform: translateY(-2px);
}

.asset-item:active {
  cursor: grabbing;
}

.asset-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-color);
}

.asset-icon svg {
  width: 24px;
  height: 24px;
}

.asset-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  width: 100%;
}

.asset-name {
  font-size: 11px;
  color: #fff;
  font-weight: 500;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
}

.asset-type {
  font-size: 10px;
  color: #595959;
}
</style>
