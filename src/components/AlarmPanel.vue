<template>
  <div class="alarm-panel" :class="{ collapsed }">
    <div class="panel-header" @click="toggleCollapse">
      <div class="header-left">
        <span class="panel-title">报警信息</span>
        <span class="alarm-count" v-if="unacknowledgedCount > 0">
          {{ unacknowledgedCount }}
        </span>
      </div>
      <span class="collapse-icon">{{ collapsed ? '^' : 'v' }}</span>
    </div>

    <div class="panel-content" v-show="!collapsed">
      <div class="filter-tabs">
        <button 
          v-for="tab in filterTabs" 
          :key="tab.value"
          :class="{ active: activeFilter === tab.value }"
          @click="activeFilter = tab.value"
        >
          {{ tab.label }}
          <span class="tab-count">{{ getFilterCount(tab.value) }}</span>
        </button>
      </div>

      <div class="alarm-list">
        <div 
          v-for="alarm in filteredAlarms" 
          :key="alarm.id"
          class="alarm-item"
          :class="[alarm.level, { acknowledged: alarm.acknowledged }]"
          @click="$emit('selectAlarm', alarm)"
        >
          <div class="alarm-indicator"></div>
          <div class="alarm-content">
            <div class="alarm-header">
              <span class="alarm-device">{{ alarm.deviceName }}</span>
              <span class="alarm-level" :class="alarm.level">
                {{ alarm.level === 'alarm' ? '报警' : '预警' }}
              </span>
            </div>
            <p class="alarm-message">{{ alarm.message }}</p>
            <div class="alarm-footer">
              <span class="alarm-time">{{ formatTime(alarm.timestamp) }}</span>
              <button 
                v-if="!alarm.acknowledged"
                class="ack-btn"
                @click.stop="acknowledge(alarm.id)"
              >
                确认
              </button>
            </div>
          </div>
        </div>

        <div v-if="filteredAlarms.length === 0" class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
          <span>暂无报警信息</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { AlarmRecord } from '@/types'
import { useSceneStore } from '@/store/scene'

const store = useSceneStore()

defineEmits<{
  (e: 'selectAlarm', alarm: AlarmRecord): void
}>()

const collapsed = ref(false)
const activeFilter = ref<'all' | 'alarm' | 'warning' | 'unacknowledged'>('all')

const filterTabs = [
  { value: 'all' as const, label: '全部' },
  { value: 'alarm' as const, label: '报警' },
  { value: 'warning' as const, label: '预警' },
  { value: 'unacknowledged' as const, label: '未确认' }
]

const unacknowledgedCount = computed(() => 
  store.alarms.filter(a => !a.acknowledged).length
)

const filteredAlarms = computed(() => {
  let result = store.alarms
  
  switch (activeFilter.value) {
    case 'alarm':
      result = result.filter(a => a.level === 'alarm')
      break
    case 'warning':
      result = result.filter(a => a.level === 'warning')
      break
    case 'unacknowledged':
      result = result.filter(a => !a.acknowledged)
      break
  }
  
  return result.slice(0, 20)
})

function getFilterCount(filter: string): number {
  switch (filter) {
    case 'all':
      return store.alarms.length
    case 'alarm':
      return store.alarms.filter(a => a.level === 'alarm').length
    case 'warning':
      return store.alarms.filter(a => a.level === 'warning').length
    case 'unacknowledged':
      return store.alarms.filter(a => !a.acknowledged).length
    default:
      return 0
  }
}

function toggleCollapse() {
  collapsed.value = !collapsed.value
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('zh-CN', { hour12: false })
}

function acknowledge(id: string) {
  store.acknowledgeAlarm(id)
}
</script>

<style scoped>
.alarm-panel {
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 340px;
  max-height: 400px;
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  backdrop-filter: blur(10px);
  z-index: 50;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: linear-gradient(90deg, rgba(245, 34, 45, 0.2) 0%, transparent 100%);
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

.alarm-count {
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  background: #f5222d;
  border-radius: 10px;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.collapse-icon {
  font-size: 12px;
  color: #8c8c8c;
}

.panel-content {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.filter-tabs {
  display: flex;
  gap: 4px;
  padding: 8px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  flex-shrink: 0;
}

.filter-tabs button {
  flex: 1;
  padding: 5px 8px;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: #8c8c8c;
  font-size: 11px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.filter-tabs button:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.05);
}

.filter-tabs button.active {
  background: rgba(24, 144, 255, 0.2);
  color: #fff;
}

.tab-count {
  font-size: 10px;
  opacity: 0.7;
}

.alarm-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.alarm-item {
  display: flex;
  gap: 10px;
  padding: 10px;
  margin-bottom: 6px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 6px;
  border-left: 3px solid transparent;
  cursor: pointer;
  transition: all 0.2s ease;
}

.alarm-item:hover {
  background: rgba(255, 255, 255, 0.06);
}

.alarm-item.alarm {
  border-left-color: #f5222d;
}

.alarm-item.warning {
  border-left-color: #faad14;
}

.alarm-item.acknowledged {
  opacity: 0.6;
}

.alarm-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 4px;
  flex-shrink: 0;
}

.alarm-item.alarm .alarm-indicator {
  background: #f5222d;
  animation: blink 1s ease-in-out infinite;
}

.alarm-item.warning .alarm-indicator {
  background: #faad14;
}

@keyframes blink {
  0%, 100% { opacity: 1; box-shadow: 0 0 6px #f5222d; }
  50% { opacity: 0.3; box-shadow: 0 0 2px #f5222d; }
}

.alarm-content {
  flex: 1;
  min-width: 0;
}

.alarm-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.alarm-device {
  font-size: 12px;
  font-weight: 600;
  color: #fff;
}

.alarm-level {
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 3px;
  font-weight: 500;
}

.alarm-level.alarm {
  background: rgba(245, 34, 45, 0.2);
  color: #f5222d;
}

.alarm-level.warning {
  background: rgba(250, 173, 20, 0.2);
  color: #faad14;
}

.alarm-message {
  font-size: 11px;
  color: #bfbfbf;
  margin: 0 0 6px 0;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.alarm-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.alarm-time {
  font-size: 10px;
  color: #595959;
}

.ack-btn {
  padding: 3px 10px;
  background: rgba(24, 144, 255, 0.2);
  border: 1px solid rgba(24, 144, 255, 0.3);
  border-radius: 4px;
  color: #1890ff;
  font-size: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.ack-btn:hover {
  background: rgba(24, 144, 255, 0.3);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #595959;
}

.empty-state svg {
  width: 40px;
  height: 40px;
  margin-bottom: 10px;
  opacity: 0.5;
}

.empty-state span {
  font-size: 12px;
}
</style>
