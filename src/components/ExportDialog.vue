<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="visible" class="dialog-mask" @click.self="handleClose">
        <div class="dialog-container">
          <div class="dialog-header">
            <span class="dialog-title">导出效果图</span>
            <button class="close-btn" @click="handleClose">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          <div class="dialog-body">
            <div class="section">
              <div class="section-title">尺寸设置</div>
              <div class="preset-grid">
                <button
                  v-for="(preset, key) in sizePresetList"
                  :key="key"
                  class="preset-btn"
                  :class="{ active: sizePreset === key }"
                  @click="selectSizePreset(key)"
                >
                  {{ preset.label }}
                </button>
              </div>
              <div v-if="sizePreset === 'custom'" class="custom-size">
                <div class="size-input-group">
                  <label>宽度</label>
                  <input
                    type="number"
                    v-model.number="customWidth"
                    min="100"
                    max="10000"
                    @input="handleWidthChange"
                  />
                  <span class="unit">px</span>
                </div>
                <div class="link-icon" :class="{ active: keepAspectRatio }" @click="keepAspectRatio = !keepAspectRatio">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                  </svg>
                </div>
                <div class="size-input-group">
                  <label>高度</label>
                  <input
                    type="number"
                    v-model.number="customHeight"
                    min="100"
                    max="10000"
                    @input="handleHeightChange"
                  />
                  <span class="unit">px</span>
                </div>
              </div>
              <div class="aspect-row" v-if="sizePreset === 'custom'">
                <label class="checkbox-label">
                  <input type="checkbox" v-model="keepAspectRatio" />
                  <span>保持宽高比</span>
                </label>
              </div>
            </div>

            <div class="section">
              <div class="section-title">格式设置</div>
              <div class="format-buttons">
                <button
                  v-for="fmt in formats"
                  :key="fmt.value"
                  class="format-btn"
                  :class="{ active: config.format === fmt.value }"
                  @click="config.format = fmt.value"
                >
                  {{ fmt.label }}
                </button>
              </div>
              <div v-if="config.format !== 'png'" class="quality-control">
                <div class="quality-header">
                  <label>质量</label>
                  <span class="quality-value">{{ qualityPercent }}%</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="100"
                  v-model.number="qualityPercent"
                  class="slider"
                />
                <div class="quality-labels">
                  <span>低</span>
                  <span>高</span>
                </div>
              </div>
            </div>

            <div class="section">
              <div class="section-title watermark-title">
                <span>水印设置</span>
                <label class="switch">
                  <input type="checkbox" v-model="config.watermark.enabled" />
                  <span class="slider-switch"></span>
                </label>
              </div>
              <div v-show="config.watermark.enabled" class="watermark-content">
                <div class="form-row">
                  <label>水印文字</label>
                  <input
                    type="text"
                    v-model="config.watermark.text"
                    placeholder="请输入水印文字"
                    maxlength="50"
                  />
                </div>
                <div class="form-row">
                  <label>字体大小</label>
                  <div class="size-control">
                    <input
                      type="range"
                      min="12"
                      max="72"
                      v-model.number="config.watermark.fontSize"
                      class="slider small"
                    />
                    <span class="size-value">{{ config.watermark.fontSize }}px</span>
                  </div>
                </div>
                <div class="form-row">
                  <label>颜色</label>
                  <div class="color-picker-wrapper">
                    <input
                      type="color"
                      v-model="config.watermark.color"
                      class="color-picker"
                    />
                    <span class="color-value">{{ config.watermark.color }}</span>
                  </div>
                </div>
                <div class="form-row">
                  <label>透明度</label>
                  <div class="size-control">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      v-model.number="opacityPercent"
                      class="slider small"
                    />
                    <span class="size-value">{{ opacityPercent }}%</span>
                  </div>
                </div>
                <div class="form-row">
                  <label>位置</label>
                  <div class="position-grid">
                    <button
                      v-for="pos in positions"
                      :key="pos.value"
                      class="position-btn"
                      :class="{ active: config.watermark.position === pos.value }"
                      @click="config.watermark.position = pos.value"
                      :title="pos.label"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="3" width="18" height="18" rx="2"/>
                        <rect v-if="pos.value === 'topLeft'" x="5" y="5" width="6" height="4" fill="currentColor"/>
                        <rect v-else-if="pos.value === 'topRight'" x="13" y="5" width="6" height="4" fill="currentColor"/>
                        <rect v-else-if="pos.value === 'bottomLeft'" x="5" y="15" width="6" height="4" fill="currentColor"/>
                        <rect v-else-if="pos.value === 'bottomRight'" x="13" y="15" width="6" height="4" fill="currentColor"/>
                        <rect v-else-if="pos.value === 'center'" x="9" y="10" width="6" height="4" fill="currentColor"/>
                      </svg>
                    </button>
                  </div>
                </div>
                <div class="form-row offset-row">
                  <div class="offset-group">
                    <label>水平偏移</label>
                    <input
                      type="number"
                      v-model.number="config.watermark.offsetX"
                      min="0"
                      max="500"
                    />
                    <span class="unit">px</span>
                  </div>
                  <div class="offset-group">
                    <label>垂直偏移</label>
                    <input
                      type="number"
                      v-model.number="config.watermark.offsetY"
                      min="0"
                      max="500"
                    />
                    <span class="unit">px</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="preview-hint">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="16" x2="12" y2="12"/>
                <line x1="12" y1="8" x2="12.01" y2="8"/>
              </svg>
              <span>导出效果以实际渲染结果为准</span>
            </div>
          </div>

          <div class="dialog-footer">
            <button class="btn btn-cancel" @click="handleClose">取消</button>
            <button class="btn btn-primary" @click="handleExport">导出</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, reactive } from 'vue'
import { useSchemeStore } from '@/store/scheme'
import type { ExportConfig, ExportSizePreset } from '@/types'
import { EXPORT_SIZE_PRESETS } from '@/types'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'export', config: ExportConfig): void
  (e: 'update:config', config: ExportConfig): void
}>()

const store = useSchemeStore()

const config = reactive<ExportConfig>({
  ...store.exportConfig,
  watermark: { ...store.exportConfig.watermark }
})

const sizePreset = ref<ExportSizePreset>('original')
const customWidth = ref(1920)
const customHeight = ref(1080)
const keepAspectRatio = ref(true)
const aspectRatio = ref(16 / 9)

const sizePresetList = computed(() => EXPORT_SIZE_PRESETS)

const formats = [
  { value: 'png' as const, label: 'PNG' },
  { value: 'jpeg' as const, label: 'JPEG' },
  { value: 'webp' as const, label: 'WebP' }
]

const positions = [
  { value: 'topLeft' as const, label: '左上' },
  { value: 'topRight' as const, label: '右上' },
  { value: 'center' as const, label: '居中' },
  { value: 'bottomLeft' as const, label: '左下' },
  { value: 'bottomRight' as const, label: '右下' }
]

const qualityPercent = computed({
  get: () => Math.round(config.quality * 100),
  set: (val: number) => {
    config.quality = val / 100
  }
})

const opacityPercent = computed({
  get: () => Math.round(config.watermark.opacity * 100),
  set: (val: number) => {
    config.watermark.opacity = val / 100
  }
})

function selectSizePreset(preset: ExportSizePreset) {
  sizePreset.value = preset
  if (preset === 'original') {
    config.width = 0
    config.height = 0
  } else if (preset !== 'custom') {
    const presetData = EXPORT_SIZE_PRESETS[preset]
    config.width = presetData.width
    config.height = presetData.height
    customWidth.value = presetData.width
    customHeight.value = presetData.height
    aspectRatio.value = presetData.width / presetData.height
  }
}

function handleWidthChange() {
  if (keepAspectRatio.value && customWidth.value > 0) {
    customHeight.value = Math.round(customWidth.value / aspectRatio.value)
    config.width = customWidth.value
    config.height = customHeight.value
  } else {
    config.width = customWidth.value
  }
}

function handleHeightChange() {
  if (keepAspectRatio.value && customHeight.value > 0) {
    customWidth.value = Math.round(customHeight.value * aspectRatio.value)
    config.width = customWidth.value
    config.height = customHeight.value
  } else {
    config.height = customHeight.value
  }
}

function handleClose() {
  emit('close')
}

function handleExport() {
  const exportConfig: ExportConfig = {
    ...config,
    watermark: { ...config.watermark }
  }
  emit('update:config', exportConfig)
  emit('export', exportConfig)
}

watch(
  () => props.visible,
  (val) => {
    if (val) {
      Object.assign(config, store.exportConfig)
      config.watermark = { ...store.exportConfig.watermark }
      if (config.width === 0 && config.height === 0) {
        sizePreset.value = 'original'
      } else if (
        config.width === EXPORT_SIZE_PRESETS.hd.width &&
        config.height === EXPORT_SIZE_PRESETS.hd.height
      ) {
        sizePreset.value = 'hd'
      } else if (
        config.width === EXPORT_SIZE_PRESETS.fullHd.width &&
        config.height === EXPORT_SIZE_PRESETS.fullHd.height
      ) {
        sizePreset.value = 'fullHd'
      } else if (
        config.width === EXPORT_SIZE_PRESETS['4k'].width &&
        config.height === EXPORT_SIZE_PRESETS['4k'].height
      ) {
        sizePreset.value = '4k'
      } else {
        sizePreset.value = 'custom'
        customWidth.value = config.width || 1920
        customHeight.value = config.height || 1080
      }
      if (customWidth.value > 0 && customHeight.value > 0) {
        aspectRatio.value = customWidth.value / customHeight.value
      }
    }
  }
)
</script>

<style scoped>
.dialog-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.dialog-container {
  width: 480px;
  max-height: 90vh;
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  backdrop-filter: blur(20px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
  background: linear-gradient(90deg, rgba(24, 144, 255, 0.15) 0%, transparent 100%);
}

.dialog-title {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
}

.close-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.close-btn svg {
  width: 16px;
  height: 16px;
}

.dialog-body {
  flex: 1;
  padding: 16px 20px;
  overflow-y: auto;
}

.section {
  margin-bottom: 20px;
}

.section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.watermark-title {
  margin-bottom: 0;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 12px;
}

.preset-btn {
  padding: 8px 10px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  color: var(--text-secondary);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: center;
}

.preset-btn:hover {
  background: rgba(24, 144, 255, 0.15);
  border-color: rgba(24, 144, 255, 0.4);
  color: var(--text-primary);
}

.preset-btn.active {
  background: rgba(24, 144, 255, 0.25);
  border-color: var(--primary-color);
  color: #fff;
}

.custom-size {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.size-input-group {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 6px;
}

.size-input-group label {
  font-size: 12px;
  color: var(--text-secondary);
  white-space: nowrap;
}

.size-input-group input {
  flex: 1;
  width: 100%;
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 4px;
  color: var(--text-primary);
  font-size: 12px;
  outline: none;
  transition: all 0.2s ease;
}

.size-input-group input:focus {
  border-color: var(--primary-color);
  background: rgba(24, 144, 255, 0.1);
}

.unit {
  font-size: 11px;
  color: var(--text-secondary);
  white-space: nowrap;
}

.link-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.link-icon:hover {
  color: var(--text-primary);
}

.link-icon.active {
  color: var(--primary-color);
}

.link-icon svg {
  width: 16px;
  height: 16px;
}

.aspect-row {
  display: flex;
  justify-content: flex-end;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 12px;
  color: var(--text-secondary);
  user-select: none;
}

.checkbox-label input {
  cursor: pointer;
  accent-color: var(--primary-color);
}

.format-buttons {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.format-btn {
  flex: 1;
  padding: 8px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.format-btn:hover {
  background: rgba(24, 144, 255, 0.15);
  border-color: rgba(24, 144, 255, 0.4);
  color: var(--text-primary);
}

.format-btn.active {
  background: rgba(24, 144, 255, 0.25);
  border-color: var(--primary-color);
  color: #fff;
}

.quality-control {
  margin-top: 12px;
}

.quality-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.quality-header label {
  font-size: 12px;
  color: var(--text-secondary);
}

.quality-value {
  font-size: 12px;
  color: var(--primary-color);
  font-weight: 600;
}

.slider {
  width: 100%;
  height: 4px;
  -webkit-appearance: none;
  appearance: none;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  outline: none;
  cursor: pointer;
}

.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  background: var(--primary-color);
  border-radius: 50%;
  cursor: pointer;
  box-shadow: 0 0 8px rgba(24, 144, 255, 0.5);
  transition: all 0.2s ease;
}

.slider::-webkit-slider-thumb:hover {
  transform: scale(1.2);
  box-shadow: 0 0 12px rgba(24, 144, 255, 0.7);
}

.slider.small {
  flex: 1;
}

.quality-labels {
  display: flex;
  justify-content: space-between;
  margin-top: 4px;
  font-size: 10px;
  color: var(--text-secondary);
}

.switch {
  position: relative;
  display: inline-block;
  width: 40px;
  height: 22px;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider-switch {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.15);
  border-radius: 22px;
  transition: 0.3s;
}

.slider-switch:before {
  position: absolute;
  content: "";
  height: 16px;
  width: 16px;
  left: 3px;
  bottom: 3px;
  background-color: #8c8c8c;
  border-radius: 50%;
  transition: 0.3s;
}

.switch input:checked + .slider-switch {
  background-color: rgba(24, 144, 255, 0.4);
}

.switch input:checked + .slider-switch:before {
  transform: translateX(18px);
  background-color: var(--primary-color);
}

.watermark-content {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.form-row {
  margin-bottom: 14px;
}

.form-row:last-child {
  margin-bottom: 0;
}

.form-row > label {
  display: block;
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 6px;
}

.form-row input[type="text"] {
  width: 100%;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 6px;
  color: var(--text-primary);
  font-size: 13px;
  outline: none;
  transition: all 0.2s ease;
}

.form-row input[type="text"]:focus {
  border-color: var(--primary-color);
  background: rgba(24, 144, 255, 0.1);
}

.form-row input[type="number"] {
  width: 100%;
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 4px;
  color: var(--text-primary);
  font-size: 12px;
  outline: none;
  transition: all 0.2s ease;
}

.form-row input[type="number"]:focus {
  border-color: var(--primary-color);
  background: rgba(24, 144, 255, 0.1);
}

.size-control {
  display: flex;
  align-items: center;
  gap: 12px;
}

.size-value {
  font-size: 12px;
  color: var(--text-primary);
  font-weight: 500;
  min-width: 50px;
  text-align: right;
}

.color-picker-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.color-picker {
  width: 36px;
  height: 28px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  background: transparent;
  cursor: pointer;
}

.color-picker::-webkit-color-swatch-wrapper {
  padding: 2px;
}

.color-picker::-webkit-color-swatch {
  border-radius: 2px;
  border: none;
}

.color-value {
  font-size: 12px;
  color: var(--text-secondary);
  font-family: monospace;
}

.position-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
}

.position-btn {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
  padding: 6px;
}

.position-btn:hover {
  background: rgba(24, 144, 255, 0.15);
  border-color: rgba(24, 144, 255, 0.4);
  color: var(--text-primary);
}

.position-btn.active {
  background: rgba(24, 144, 255, 0.25);
  border-color: var(--primary-color);
  color: #fff;
}

.position-btn svg {
  width: 100%;
  height: 100%;
}

.offset-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.offset-group {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.offset-group > label {
  font-size: 12px;
  color: var(--text-secondary);
  width: 100%;
  margin-bottom: 4px;
}

.offset-group input {
  flex: 1;
  min-width: 0;
}

.preview-hint {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: rgba(24, 144, 255, 0.08);
  border: 1px solid rgba(24, 144, 255, 0.2);
  border-radius: 6px;
  margin-top: 8px;
}

.preview-hint svg {
  width: 16px;
  height: 16px;
  color: var(--primary-color);
  flex-shrink: 0;
}

.preview-hint span {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.4;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid var(--border-color);
  background: rgba(0, 0, 0, 0.1);
}

.btn {
  padding: 8px 20px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.btn-cancel {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.15);
  color: var(--text-secondary);
}

.btn-cancel:hover {
  background: rgba(255, 255, 255, 0.15);
  color: var(--text-primary);
}

.btn-primary {
  background: var(--primary-color);
  border-color: var(--primary-color);
  color: #fff;
}

.btn-primary:hover {
  background: #40a9ff;
  border-color: #40a9ff;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.4);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.fade-enter-active .dialog-container,
.fade-leave-active .dialog-container {
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.fade-enter-from .dialog-container,
.fade-leave-to .dialog-container {
  transform: scale(0.95) translateY(-10px);
  opacity: 0;
}
</style>
