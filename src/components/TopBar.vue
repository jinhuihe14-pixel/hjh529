<template>
  <div class="top-bar">
    <div class="left-section">
      <div class="logo">
        <div class="logo-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
          </svg>
        </div>
        <div class="title">
          <h1>重工厂区数字孪生3D可视化系统</h1>
          <p>Digital Twin Factory Visualization</p>
        </div>
      </div>
    </div>

    <div class="center-section">
      <div class="status-cards">
        <div class="status-card">
          <span class="label">设备总数</span>
          <span class="value">{{ deviceCount }}</span>
        </div>
        <div class="status-card normal">
          <span class="label">正常运行</span>
          <span class="value">{{ statusCounts.get('normal') || 0 }}</span>
        </div>
        <div class="status-card warning">
          <span class="label">预警</span>
          <span class="value">{{ statusCounts.get('warning') || 0 }}</span>
        </div>
        <div class="status-card alarm">
          <span class="label">报警</span>
          <span class="value alarm-value">{{ statusCounts.get('alarm') || 0 }}</span>
        </div>
        <div class="status-card offline">
          <span class="label">离线</span>
          <span class="value">{{ statusCounts.get('offline') || 0 }}</span>
        </div>
      </div>
    </div>

    <div class="right-section">
      <div class="status-indicator" :class="{ online: isOnline, offline: !isOnline }">
        <div class="dot"></div>
        <span>{{ isOnline ? '在线' : '离线' }}</span>
      </div>
      <div class="time-display">
        <div class="time">{{ currentTime }}</div>
        <div class="date">{{ currentDate }}</div>
      </div>
      <div class="fps-display">
        <span class="fps-label">FPS</span>
        <span class="fps-value" :class="{ low: fps < 30, medium: fps >= 30 && fps < 50 }">{{ fps }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useSceneStore } from '@/store/scene'

const store = useSceneStore()

const fps = ref(60)
const currentTime = ref('')
const currentDate = ref('')
const isOnline = ref(true)

const deviceCount = computed(() => store.deviceList.length)
const statusCounts = computed(() => store.devicesByStatus)

let timeInterval: number | null = null
let fpsInterval: number | null = null

function updateTime() {
  const now = new Date()
  currentTime.value = now.toLocaleTimeString('zh-CN', { hour12: false })
  currentDate.value = now.toLocaleDateString('zh-CN', { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit',
    weekday: 'short'
  })
}

function updateFps() {
  fps.value = store.fps
}

function handleOnline() {
  isOnline.value = true
}

function handleOffline() {
  isOnline.value = false
}

onMounted(() => {
  updateTime()
  timeInterval = window.setInterval(updateTime, 1000)
  fpsInterval = window.setInterval(updateFps, 500)
  
  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)
  isOnline.value = navigator.onLine
})

onUnmounted(() => {
  if (timeInterval) clearInterval(timeInterval)
  if (fpsInterval) clearInterval(fpsInterval)
  window.removeEventListener('online', handleOnline)
  window.removeEventListener('offline', handleOffline)
})
</script>

<style scoped>
.top-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: linear-gradient(180deg, rgba(10, 22, 40, 0.95) 0%, rgba(10, 22, 40, 0.8) 100%);
  border-bottom: 1px solid rgba(24, 144, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  z-index: 100;
  backdrop-filter: blur(10px);
}

.left-section {
  display: flex;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.logo-icon svg {
  width: 20px;
  height: 20px;
}

.title h1 {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  margin: 0;
  background: linear-gradient(90deg, #fff 0%, #91d5ff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.title p {
  font-size: 11px;
  color: #8c8c8c;
  margin: 2px 0 0 0;
  letter-spacing: 0.5px;
}

.center-section {
  flex: 1;
  display: flex;
  justify-content: center;
}

.status-cards {
  display: flex;
  gap: 16px;
}

.status-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 6px 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 6px;
  min-width: 70px;
}

.status-card .label {
  font-size: 11px;
  color: #8c8c8c;
  margin-bottom: 2px;
}

.status-card .value {
  font-size: 20px;
  font-weight: 700;
  color: #fff;
  font-family: 'DIN', 'Arial', sans-serif;
}

.status-card.normal .value {
  color: #52c41a;
}

.status-card.warning .value {
  color: #faad14;
}

.status-card.alarm .value {
  color: #f5222d;
}

.status-card.alarm .alarm-value {
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.status-card.offline .value {
  color: #8c8c8c;
}

.right-section {
  display: flex;
  align-items: center;
  gap: 20px;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
}

.status-indicator.online {
  background: rgba(82, 196, 26, 0.15);
  color: #52c41a;
}

.status-indicator.offline {
  background: rgba(245, 34, 45, 0.15);
  color: #f5222d;
}

.status-indicator .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
}

.status-indicator.online .dot {
  animation: blink 2s ease-in-out infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; box-shadow: 0 0 8px currentColor; }
  50% { opacity: 0.5; box-shadow: 0 0 4px currentColor; }
}

.time-display {
  text-align: right;
}

.time-display .time {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  font-family: 'DIN', 'Arial', sans-serif;
  line-height: 1.2;
}

.time-display .date {
  font-size: 11px;
  color: #8c8c8c;
}

.fps-display {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
}

.fps-label {
  font-size: 10px;
  color: #8c8c8c;
  text-transform: uppercase;
}

.fps-value {
  font-size: 14px;
  font-weight: 700;
  color: #52c41a;
  font-family: 'DIN', 'Arial', sans-serif;
}

.fps-value.medium {
  color: #faad14;
}

.fps-value.low {
  color: #f5222d;
}
</style>
