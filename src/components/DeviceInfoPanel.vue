<template>
  <div class="device-info-panel" v-if="device">
    <div class="panel-header">
      <div class="header-left">
        <div class="device-icon" :class="device.type">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/>
          </svg>
        </div>
        <div class="device-title">
          <h3>{{ device.name }}</h3>
          <p>{{ deviceTypeName }}</p>
        </div>
      </div>
      <button class="close-btn" @click="$emit('close')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>

    <div class="status-section">
      <div class="status-badge" :class="device.status">
        <span class="status-dot"></span>
        <span class="status-text">{{ statusText }}</span>
      </div>
      <div class="last-update">
        更新时间: {{ formatTime(device.lastUpdate) }}
      </div>
    </div>

    <div class="info-section">
      <div class="info-item">
        <span class="info-label">设备ID</span>
        <span class="info-value">{{ device.id }}</span>
      </div>
      <div class="info-item">
        <span class="info-label">所属车间</span>
        <span class="info-value">{{ workshopName }}</span>
      </div>
      <div class="info-item">
        <span class="info-label">位置</span>
        <span class="info-value">
          X:{{ device.position.x.toFixed(1) }} 
          Y:{{ device.position.y.toFixed(1) }} 
          Z:{{ device.position.z.toFixed(1) }}
        </span>
      </div>
    </div>

    <div class="metrics-section">
      <div class="section-title">实时指标</div>
      <div class="metrics-grid">
        <div 
          v-for="metric in device.metrics" 
          :key="metric.name"
          class="metric-card"
          :class="getMetricStatus(metric)"
        >
          <div class="metric-header">
            <span class="metric-name">{{ metric.name }}</span>
            <span class="metric-status" :class="getMetricStatus(metric)">
              {{ getMetricStatusText(metric) }}
            </span>
          </div>
          <div class="metric-value">
            <span class="value">{{ metric.value }}</span>
            <span class="unit">{{ metric.unit }}</span>
          </div>
          <div class="metric-bar">
            <div 
              class="metric-fill"
              :style="{ width: getMetricPercent(metric) + '%' }"
            ></div>
            <div 
              class="warning-marker"
              :style="{ left: (metric.warningThreshold / metric.range[1]) * 100 + '%' }"
            ></div>
            <div 
              class="alarm-marker"
              :style="{ left: (metric.alarmThreshold / metric.range[1]) * 100 + '%' }"
            ></div>
          </div>
          <div class="metric-range">
            <span>{{ metric.range[0] }}</span>
            <span>{{ metric.range[1] }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="chart-section">
      <div class="section-title">
        <span>历史趋势</span>
        <div class="time-tabs">
          <button 
            v-for="tab in timeTabs" 
            :key="tab.value"
            :class="{ active: selectedTime === tab.value }"
            @click="selectedTime = tab.value"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>
      <div class="chart-container">
        <div ref="chartRef" class="chart"></div>
      </div>
    </div>

    <div class="actions-section">
      <button class="action-btn primary" @click="$emit('focus', device.id)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <circle cx="12" cy="12" r="3"/>
        </svg>
        定位设备
      </button>
      <button class="action-btn" @click="$emit('history', device.id)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <polyline points="12 6 12 12 16 14"/>
        </svg>
        历史数据
      </button>
      <button class="action-btn" @click="$emit('fault', device.id)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
        故障记录
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import * as echarts from 'echarts'
import type { DeviceData, DeviceMetric, DeviceStatus } from '@/types'
import { useSceneStore } from '@/store/scene'

const props = defineProps<{
  device: DeviceData | null
}>()

defineEmits<{
  (e: 'close'): void
  (e: 'focus', deviceId: string): void
  (e: 'history', deviceId: string): void
  (e: 'fault', deviceId: string): void
}>()

const store = useSceneStore()
const chartRef = ref<HTMLElement>()
let chart: echarts.ECharts | null = null

const selectedTime = ref('1h')
const timeTabs = [
  { value: '1h', label: '1小时' },
  { value: '6h', label: '6小时' },
  { value: '24h', label: '24小时' }
]

const deviceTypeName = computed(() => {
  const names: Record<string, string> = {
    motor: '电机',
    pump: '泵组',
    reactor: '反应器',
    tank: '储罐',
    compressor: '压缩机',
    boiler: '锅炉',
    valve: '阀门',
    sensor: '传感器'
  }
  return props.device ? (names[props.device.type] || '设备') : ''
})

const statusText = computed(() => {
  const texts: Record<DeviceStatus, string> = {
    normal: '正常运行',
    warning: '预警状态',
    alarm: '报警状态',
    offline: '离线'
  }
  return props.device ? texts[props.device.status] : ''
})

const workshopName = computed(() => {
  if (!props.device) return ''
  const workshop = store.workshops.get(props.device.workshop)
  return workshop ? workshop.name : '室外'
})

function formatTime(timestamp: number): string {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('zh-CN', { hour12: false })
}

function getMetricStatus(metric: DeviceMetric): 'normal' | 'warning' | 'alarm' {
  if (metric.value >= metric.alarmThreshold) return 'alarm'
  if (metric.value >= metric.warningThreshold) return 'warning'
  return 'normal'
}

function getMetricStatusText(metric: DeviceMetric): string {
  const status = getMetricStatus(metric)
  const texts = { normal: '正常', warning: '预警', alarm: '报警' }
  return texts[status]
}

function getMetricPercent(metric: DeviceMetric): number {
  const range = metric.range[1] - metric.range[0]
  return Math.min(100, Math.max(0, ((metric.value - metric.range[0]) / range) * 100))
}

function initChart() {
  if (!chartRef.value) return
  
  chart = echarts.init(chartRef.value, 'dark')
  
  const option: echarts.EChartsOption = {
    backgroundColor: 'transparent',
    grid: {
      top: 20,
      right: 10,
      bottom: 24,
      left: 40
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      axisLabel: { color: '#8c8c8c', fontSize: 10 },
      splitLine: { show: false },
      data: generateTimeLabels(20)
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisLabel: { color: '#8c8c8c', fontSize: 10 },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } }
    },
    series: [{
      type: 'line',
      smooth: true,
      symbol: 'none',
      lineStyle: { width: 2, color: '#1890ff' },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(24, 144, 255, 0.3)' },
          { offset: 1, color: 'rgba(24, 144, 255, 0.05)' }
        ])
      },
      data: generateMockData(20)
    }]
  }
  
  chart.setOption(option)
}

function generateTimeLabels(count: number): string[] {
  const labels: string[] = []
  const now = new Date()
  for (let i = count - 1; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 3 * 60 * 1000)
    labels.push(time.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }))
  }
  return labels
}

function generateMockData(count: number): number[] {
  const data: number[] = []
  let value = 50
  for (let i = 0; i < count; i++) {
    value += (Math.random() - 0.5) * 15
    value = Math.max(20, Math.min(85, value))
    data.push(Math.round(value * 10) / 10)
  }
  return data
}

watch(() => props.device, (newDevice) => {
  if (newDevice && chart) {
    // 更新图表数据
  }
})

onMounted(() => {
  if (props.device) {
    initChart()
  }
})
</script>

<style scoped>
.device-info-panel {
  position: fixed;
  top: 80px;
  right: 280px;
  width: 320px;
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  backdrop-filter: blur(10px);
  z-index: 60;
  overflow: hidden;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  background: linear-gradient(90deg, rgba(24, 144, 255, 0.15) 0%, transparent 100%);
  border-bottom: 1px solid var(--border-color);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.device-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(24, 144, 255, 0.2);
  border-radius: 8px;
  color: var(--primary-color);
}

.device-icon svg {
  width: 22px;
  height: 22px;
}

.device-title h3 {
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  margin: 0;
}

.device-title p {
  font-size: 11px;
  color: #8c8c8c;
  margin: 2px 0 0 0;
}

.close-btn {
  width: 28px;
  height: 28px;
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

.close-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.close-btn svg {
  width: 16px;
  height: 16px;
}

.status-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.status-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.normal {
  background: rgba(82, 196, 26, 0.15);
  color: #52c41a;
}

.status-badge.warning {
  background: rgba(250, 173, 20, 0.15);
  color: #faad14;
}

.status-badge.alarm {
  background: rgba(245, 34, 45, 0.15);
  color: #f5222d;
}

.status-badge.offline {
  background: rgba(140, 140, 140, 0.15);
  color: #8c8c8c;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.status-badge.alarm .status-dot {
  animation: blink 1s ease-in-out infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.last-update {
  font-size: 11px;
  color: #8c8c8c;
}

.info-section {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
}

.info-label {
  font-size: 12px;
  color: #8c8c8c;
}

.info-value {
  font-size: 12px;
  color: #d9d9d9;
}

.metrics-section {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 12px;
}

.metrics-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.metric-card {
  padding: 10px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 6px;
  border: 1px solid transparent;
}

.metric-card.warning {
  border-color: rgba(250, 173, 20, 0.3);
  background: rgba(250, 173, 20, 0.05);
}

.metric-card.alarm {
  border-color: rgba(245, 34, 45, 0.3);
  background: rgba(245, 34, 45, 0.05);
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.metric-name {
  font-size: 12px;
  color: #d9d9d9;
}

.metric-status {
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 3px;
}

.metric-status.normal {
  background: rgba(82, 196, 26, 0.15);
  color: #52c41a;
}

.metric-status.warning {
  background: rgba(250, 173, 20, 0.15);
  color: #faad14;
}

.metric-status.alarm {
  background: rgba(245, 34, 45, 0.15);
  color: #f5222d;
}

.metric-value {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-bottom: 8px;
}

.metric-value .value {
  font-size: 20px;
  font-weight: 700;
  color: #fff;
  font-family: 'DIN', 'Arial', sans-serif;
}

.metric-value .unit {
  font-size: 11px;
  color: #8c8c8c;
}

.metric-bar {
  position: relative;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  margin-bottom: 4px;
}

.metric-fill {
  height: 100%;
  background: linear-gradient(90deg, #1890ff 0%, #52c41a 100%);
  border-radius: 2px;
  transition: width 0.5s ease;
}

.metric-card.warning .metric-fill {
  background: linear-gradient(90deg, #faad14 0%, #f5222d 100%);
}

.metric-card.alarm .metric-fill {
  background: #f5222d;
}

.warning-marker, .alarm-marker {
  position: absolute;
  top: -2px;
  width: 2px;
  height: 8px;
  border-radius: 1px;
}

.warning-marker {
  background: #faad14;
}

.alarm-marker {
  background: #f5222d;
}

.metric-range {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: #595959;
}

.chart-section {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.chart-section .section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.time-tabs {
  display: flex;
  gap: 2px;
}

.time-tabs button {
  padding: 3px 8px;
  background: transparent;
  border: none;
  color: #8c8c8c;
  font-size: 10px;
  cursor: pointer;
  border-radius: 3px;
  transition: all 0.2s ease;
}

.time-tabs button:hover {
  color: #fff;
}

.time-tabs button.active {
  background: rgba(24, 144, 255, 0.2);
  color: #fff;
}

.chart-container {
  height: 120px;
}

.chart {
  width: 100%;
  height: 100%;
}

.actions-section {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 8px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  color: #d9d9d9;
  font-size: 11px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-btn:hover {
  background: rgba(24, 144, 255, 0.1);
  border-color: rgba(24, 144, 255, 0.3);
  color: #fff;
}

.action-btn.primary {
  background: rgba(24, 144, 255, 0.2);
  border-color: rgba(24, 144, 255, 0.4);
  color: #fff;
}

.action-btn.primary:hover {
  background: rgba(24, 144, 255, 0.3);
}

.action-btn svg {
  width: 14px;
  height: 14px;
}
</style>
