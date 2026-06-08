<template>
  <div class="loading-screen" v-if="!loaded">
    <div class="loading-content">
      <div class="logo-animation">
        <div class="logo-ring"></div>
        <div class="logo-ring ring2"></div>
        <div class="logo-ring ring3"></div>
        <div class="logo-center">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
          </svg>
        </div>
      </div>
      
      <h1 class="title">重工厂区数字孪生3D可视化系统</h1>
      <p class="subtitle">Digital Twin Factory Visualization System</p>
      
      <div class="progress-container">
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: progress + '%' }"></div>
          <div class="progress-glow" :style="{ left: progress + '%' }"></div>
        </div>
        <div class="progress-text">
          <span>{{ progress }}%</span>
          <span>{{ loadingText }}</span>
        </div>
      </div>
      
      <div class="loading-stats">
        <div class="stat">
          <span class="stat-label">正在加载</span>
          <span class="stat-value">{{ stage }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = defineProps<{
  progress: number
  loaded: boolean
}>()

const stage = computed(() => {
  const p = props.progress
  if (p < 20) return '场景环境'
  if (p < 50) return '厂房建筑'
  if (p < 75) return '生产设备'
  if (p < 90) return '管线网络'
  if (p < 100) return '安防系统'
  return '加载完成'
})

const loadingText = computed(() => {
  const texts = ['初始化中...', '加载模型...', '构建场景...', '数据同步...', '准备就绪']
  const index = Math.min(Math.floor(props.progress / 25), 4)
  return texts[index]
})
</script>

<style scoped>
.loading-screen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, #0a1628 0%, #0d2036 50%, #0a1628 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.loading-content {
  text-align: center;
  max-width: 500px;
  width: 100%;
  padding: 40px;
}

.logo-animation {
  position: relative;
  width: 120px;
  height: 120px;
  margin: 0 auto 30px;
}

.logo-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  border: 2px solid transparent;
  border-radius: 50%;
  transform: translate(-50%, -50%);
}

.logo-ring:nth-child(1) {
  width: 120px;
  height: 120px;
  border-top-color: #1890ff;
  border-right-color: #1890ff;
  animation: rotate 2s linear infinite;
}

.logo-ring.ring2 {
  width: 100px;
  height: 100px;
  border-bottom-color: #52c41a;
  border-left-color: #52c41a;
  animation: rotate 1.5s linear infinite reverse;
}

.logo-ring.ring3 {
  width: 80px;
  height: 80px;
  border-top-color: #faad14;
  border-right-color: #faad14;
  animation: rotate 1s linear infinite;
}

@keyframes rotate {
  from { transform: translate(-50%, -50%) rotate(0deg); }
  to { transform: translate(-50%, -50%) rotate(360deg); }
}

.logo-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: 0 0 30px rgba(24, 144, 255, 0.5);
}

.logo-center svg {
  width: 28px;
  height: 28px;
}

.title {
  font-size: 28px;
  font-weight: 700;
  color: #fff;
  margin: 0 0 8px 0;
  background: linear-gradient(90deg, #fff 0%, #91d5ff 50%, #fff 100%);
  background-size: 200% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: shine 3s linear infinite;
}

@keyframes shine {
  from { background-position: 0% center; }
  to { background-position: 200% center; }
}

.subtitle {
  font-size: 14px;
  color: #8c8c8c;
  margin: 0 0 40px 0;
  letter-spacing: 2px;
}

.progress-container {
  margin-bottom: 30px;
}

.progress-bar {
  position: relative;
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #1890ff 0%, #52c41a 100%);
  border-radius: 3px;
  transition: width 0.3s ease;
  position: relative;
}

.progress-glow {
  position: absolute;
  top: 50%;
  width: 20px;
  height: 20px;
  background: #1890ff;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  filter: blur(8px);
  opacity: 0.8;
  transition: left 0.3s ease;
}

.progress-text {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
  font-size: 13px;
  color: #8c8c8c;
}

.progress-text span:first-child {
  color: #1890ff;
  font-weight: 600;
  font-family: 'DIN', 'Arial', sans-serif;
}

.loading-stats {
  display: flex;
  justify-content: center;
  gap: 40px;
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-label {
  font-size: 12px;
  color: #8c8c8c;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 14px;
  color: #91d5ff;
  font-weight: 500;
}
</style>
