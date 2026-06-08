<template>
  <div class="scheme-panel" :class="{ collapsed }">
    <div class="panel-header" @click="toggleCollapse">
      <div class="header-left">
        <span class="panel-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10 9 9 9 8 9"/>
          </svg>
        </span>
        <span class="panel-title">方案管理</span>
        <span class="current-scheme" v-if="currentScheme">
          <span class="dot"></span>
          {{ currentScheme.name }}
        </span>
      </div>
      <span class="collapse-icon">{{ collapsed ? '▾' : '▴' }}</span>
    </div>

    <div class="panel-content" v-show="!collapsed">
      <div class="action-bar">
        <button class="btn btn-primary" @click="showCreateDialog = true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          新建方案
        </button>
        <button class="btn" @click="handleSaveCurrent" :disabled="!currentScheme">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/>
            <polyline points="17 21 17 13 7 13 7 21"/>
            <polyline points="7 3 7 8 15 8"/>
          </svg>
          保存
        </button>
      </div>

      <div class="scheme-section" v-if="templateSchemes.length > 0">
        <div class="section-header">
          <span class="section-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          </span>
          <span class="section-title">模板方案</span>
          <span class="section-count">{{ templateSchemes.length }}</span>
        </div>
        <div class="scheme-list">
          <div
            v-for="scheme in templateSchemes"
            :key="scheme.id"
            class="scheme-item template-item"
            :class="{ active: currentSchemeId === scheme.id }"
            @click="handleSwitchScheme(scheme.id)"
          >
            <div class="scheme-info">
              <div class="scheme-name">
                <span class="name-text">{{ scheme.name }}</span>
                <span class="template-badge">模板</span>
              </div>
              <div class="scheme-desc" v-if="scheme.description">{{ scheme.description }}</div>
              <div class="scheme-meta">
                <span>更新于 {{ formatDate(scheme.updatedAt) }}</span>
              </div>
            </div>
            <div class="scheme-actions">
              <button class="icon-btn" title="从模板创建" @click.stop="handleCreateFromTemplate(scheme)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
              </button>
              <button class="icon-btn" title="取消模板" @click.stop="handleSetTemplate(scheme.id, false)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="scheme-section">
        <div class="section-header">
          <span class="section-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/>
            </svg>
          </span>
          <span class="section-title">我的方案</span>
          <span class="section-count">{{ normalSchemes.length }}</span>
        </div>
        <div class="scheme-list">
          <div
            v-for="scheme in normalSchemes"
            :key="scheme.id"
            class="scheme-item"
            :class="{ active: currentSchemeId === scheme.id }"
            @click="handleSwitchScheme(scheme.id)"
          >
            <div class="scheme-info">
              <div class="scheme-name">
                <span class="name-text">{{ scheme.name }}</span>
                <span class="active-badge" v-if="currentSchemeId === scheme.id">当前</span>
              </div>
              <div class="scheme-desc" v-if="scheme.description">{{ scheme.description }}</div>
              <div class="scheme-meta">
                <span>创建于 {{ formatDate(scheme.createdAt) }}</span>
                <span>·</span>
                <span>更新于 {{ formatDate(scheme.updatedAt) }}</span>
              </div>
            </div>
            <div class="scheme-actions">
              <button class="icon-btn" title="重命名" @click.stop="handleRename(scheme)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
              </button>
              <button class="icon-btn" title="复制" @click.stop="handleDuplicate(scheme.id)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
                </svg>
              </button>
              <button class="icon-btn" title="设为模板" @click.stop="handleSetTemplate(scheme.id, true)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
              </button>
              <button class="icon-btn danger" title="删除" @click.stop="handleDelete(scheme.id)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                  <line x1="10" y1="11" x2="10" y2="17"/>
                  <line x1="14" y1="11" x2="14" y2="17"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="empty-state" v-if="normalSchemes.length === 0">
            <span>暂无方案</span>
          </div>
        </div>
      </div>
    </div>

    <div class="dialog-overlay" v-if="showCreateDialog || showRenameDialog || showDeleteDialog || showTemplateCreateDialog" @click.self="closeAllDialogs">
      <div class="dialog" v-if="showCreateDialog">
        <div class="dialog-header">新建方案</div>
        <div class="dialog-body">
          <div class="form-item">
            <label>方案名称</label>
            <input type="text" v-model="newSchemeName" placeholder="请输入方案名称" ref="createNameInput" @keyup.enter="confirmCreate" />
          </div>
          <div class="form-item">
            <label>方案描述</label>
            <textarea v-model="newSchemeDesc" placeholder="请输入方案描述（可选）" rows="3"></textarea>
          </div>
        </div>
        <div class="dialog-footer">
          <button class="btn" @click="showCreateDialog = false">取消</button>
          <button class="btn btn-primary" @click="confirmCreate" :disabled="!newSchemeName.trim()">创建</button>
        </div>
      </div>

      <div class="dialog" v-if="showRenameDialog">
        <div class="dialog-header">重命名方案</div>
        <div class="dialog-body">
          <div class="form-item">
            <label>方案名称</label>
            <input type="text" v-model="renameSchemeName" placeholder="请输入新名称" ref="renameInput" @keyup.enter="confirmRename" />
          </div>
        </div>
        <div class="dialog-footer">
          <button class="btn" @click="showRenameDialog = false">取消</button>
          <button class="btn btn-primary" @click="confirmRename" :disabled="!renameSchemeName.trim()">确定</button>
        </div>
      </div>

      <div class="dialog" v-if="showDeleteDialog">
        <div class="dialog-header">确认删除</div>
        <div class="dialog-body">
          <p class="confirm-text">确定要删除方案「{{ deleteSchemeName }}」吗？</p>
          <p class="confirm-tip">此操作不可撤销</p>
        </div>
        <div class="dialog-footer">
          <button class="btn" @click="showDeleteDialog = false">取消</button>
          <button class="btn btn-danger" @click="confirmDelete">删除</button>
        </div>
      </div>

      <div class="dialog" v-if="showTemplateCreateDialog">
        <div class="dialog-header">从模板创建</div>
        <div class="dialog-body">
          <p class="template-info">基于模板「{{ templateSchemeName }}」创建新方案</p>
          <div class="form-item">
            <label>方案名称</label>
            <input type="text" v-model="newFromTemplateName" placeholder="请输入方案名称" ref="templateNameInput" @keyup.enter="confirmCreateFromTemplate" />
          </div>
        </div>
        <div class="dialog-footer">
          <button class="btn" @click="showTemplateCreateDialog = false">取消</button>
          <button class="btn btn-primary" @click="confirmCreateFromTemplate" :disabled="!newFromTemplateName.trim()">创建</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { useSchemeStore } from '@/store/scheme'
import type { DesignScheme } from '@/types'

const store = useSchemeStore()

const emit = defineEmits<{
  (e: 'switchScheme', schemeId: string): void
  (e: 'createScheme', name: string, description: string): void
  (e: 'saveCurrent'): void
  (e: 'renameScheme', schemeId: string, name: string): void
  (e: 'deleteScheme', schemeId: string): void
  (e: 'duplicateScheme', schemeId: string): void
  (e: 'setTemplate', schemeId: string, isTemplate: boolean): void
}>()

const collapsed = ref(false)

const showCreateDialog = ref(false)
const showRenameDialog = ref(false)
const showDeleteDialog = ref(false)
const showTemplateCreateDialog = ref(false)

const newSchemeName = ref('')
const newSchemeDesc = ref('')
const renameSchemeName = ref('')
const renameSchemeId = ref('')
const deleteSchemeId = ref('')
const deleteSchemeName = ref('')
const templateSchemeId = ref('')
const templateSchemeName = ref('')
const newFromTemplateName = ref('')

const createNameInput = ref<HTMLInputElement | null>(null)
const renameInput = ref<HTMLInputElement | null>(null)
const templateNameInput = ref<HTMLInputElement | null>(null)

const currentScheme = computed(() => store.currentScheme)
const currentSchemeId = computed(() => store.currentSchemeId)
const templateSchemes = computed(() => store.templateSchemes)
const normalSchemes = computed(() => store.schemeList.filter(s => !s.isTemplate))

function toggleCollapse() {
  collapsed.value = !collapsed.value
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) {
    const hours = Math.floor(diff / (1000 * 60 * 60))
    if (hours === 0) {
      const minutes = Math.floor(diff / (1000 * 60))
      if (minutes === 0) {
        return '刚刚'
      }
      return `${minutes}分钟前`
    }
    return `${hours}小时前`
  } else if (days === 1) {
    return '昨天'
  } else if (days < 7) {
    return `${days}天前`
  } else {
    return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' })
  }
}

function handleSwitchScheme(schemeId: string) {
  if (schemeId === currentSchemeId.value) return
  emit('switchScheme', schemeId)
}

function handleSaveCurrent() {
  emit('saveCurrent')
}

function handleRename(scheme: DesignScheme) {
  renameSchemeId.value = scheme.id
  renameSchemeName.value = scheme.name
  showRenameDialog.value = true
  nextTick(() => {
    renameInput.value?.focus()
    renameInput.value?.select()
  })
}

function handleDuplicate(schemeId: string) {
  emit('duplicateScheme', schemeId)
}

function handleDelete(schemeId: string) {
  const scheme = store.getSchemeById(schemeId)
  if (scheme) {
    deleteSchemeId.value = schemeId
    deleteSchemeName.value = scheme.name
    showDeleteDialog.value = true
  }
}

function handleSetTemplate(schemeId: string, isTemplate: boolean) {
  emit('setTemplate', schemeId, isTemplate)
}

function handleCreateFromTemplate(scheme: DesignScheme) {
  templateSchemeId.value = scheme.id
  templateSchemeName.value = scheme.name
  newFromTemplateName.value = `${scheme.name} 副本`
  showTemplateCreateDialog.value = true
  nextTick(() => {
    templateNameInput.value?.focus()
    templateNameInput.value?.select()
  })
}

function confirmCreate() {
  if (!newSchemeName.value.trim()) return
  emit('createScheme', newSchemeName.value.trim(), newSchemeDesc.value.trim())
  closeAllDialogs()
}

function confirmRename() {
  if (!renameSchemeName.value.trim() || !renameSchemeId.value) return
  emit('renameScheme', renameSchemeId.value, renameSchemeName.value.trim())
  closeAllDialogs()
}

function confirmDelete() {
  if (!deleteSchemeId.value) return
  emit('deleteScheme', deleteSchemeId.value)
  closeAllDialogs()
}

function confirmCreateFromTemplate() {
  if (!newFromTemplateName.value.trim() || !templateSchemeId.value) return
  const newScheme = store.createFromTemplate(templateSchemeId.value, newFromTemplateName.value.trim())
  if (newScheme) {
    emit('switchScheme', newScheme.id)
  }
  closeAllDialogs()
}

function closeAllDialogs() {
  showCreateDialog.value = false
  showRenameDialog.value = false
  showDeleteDialog.value = false
  showTemplateCreateDialog.value = false
  newSchemeName.value = ''
  newSchemeDesc.value = ''
  renameSchemeName.value = ''
  renameSchemeId.value = ''
  deleteSchemeId.value = ''
  deleteSchemeName.value = ''
  templateSchemeId.value = ''
  templateSchemeName.value = ''
  newFromTemplateName.value = ''
}
</script>

<style scoped>
.scheme-panel {
  position: fixed;
  top: 70px;
  left: 50%;
  transform: translateX(-50%);
  width: 560px;
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  backdrop-filter: blur(10px);
  z-index: 90;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.panel-header {
  padding: 10px 16px;
  background: linear-gradient(90deg, rgba(24, 144, 255, 0.2) 0%, transparent 100%);
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  user-select: none;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.panel-icon {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-color);
}

.panel-icon svg {
  width: 18px;
  height: 18px;
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

.current-scheme {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 10px;
  background: rgba(82, 196, 26, 0.15);
  border: 1px solid rgba(82, 196, 26, 0.3);
  border-radius: 12px;
  font-size: 12px;
  color: #52c41a;
}

.current-scheme .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #52c41a;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.collapse-icon {
  font-size: 12px;
  color: var(--primary-color);
  transition: transform 0.3s ease;
}

.panel-content {
  max-height: calc(100vh - 200px);
  overflow-y: auto;
}

.action-bar {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  color: #d9d9d9;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn:hover:not(:disabled) {
  background: rgba(24, 144, 255, 0.15);
  border-color: rgba(24, 144, 255, 0.3);
  color: #91d5ff;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn svg {
  width: 14px;
  height: 14px;
}

.btn-primary {
  background: rgba(24, 144, 255, 0.2);
  border-color: rgba(24, 144, 255, 0.4);
  color: #91d5ff;
}

.btn-primary:hover:not(:disabled) {
  background: rgba(24, 144, 255, 0.35);
  border-color: rgba(24, 144, 255, 0.6);
  color: #fff;
}

.btn-danger {
  background: rgba(245, 34, 45, 0.15);
  border-color: rgba(245, 34, 45, 0.3);
  color: #ff7875;
}

.btn-danger:hover:not(:disabled) {
  background: rgba(245, 34, 45, 0.3);
  border-color: rgba(245, 34, 45, 0.5);
  color: #fff;
}

.scheme-section {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.scheme-section:last-child {
  border-bottom: none;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.section-icon {
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-color);
}

.section-icon svg {
  width: 14px;
  height: 14px;
}

.section-title {
  font-size: 13px;
  font-weight: 500;
  color: #e6e6e6;
}

.section-count {
  padding: 1px 8px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  font-size: 11px;
  color: #8c8c8c;
}

.scheme-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.scheme-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.scheme-item:hover {
  background: rgba(24, 144, 255, 0.08);
  border-color: rgba(24, 144, 255, 0.2);
}

.scheme-item.active {
  background: rgba(24, 144, 255, 0.15);
  border-color: rgba(24, 144, 255, 0.4);
}

.scheme-item.template-item {
  background: rgba(250, 173, 20, 0.05);
  border-color: rgba(250, 173, 20, 0.15);
}

.scheme-item.template-item:hover {
  background: rgba(250, 173, 20, 0.1);
  border-color: rgba(250, 173, 20, 0.3);
}

.scheme-info {
  flex: 1;
  min-width: 0;
}

.scheme-name {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 2px;
}

.name-text {
  font-size: 13px;
  font-weight: 500;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.template-badge {
  padding: 1px 6px;
  background: rgba(250, 173, 20, 0.2);
  border-radius: 3px;
  font-size: 10px;
  color: #faad14;
  font-weight: 500;
}

.active-badge {
  padding: 1px 6px;
  background: rgba(82, 196, 26, 0.2);
  border-radius: 3px;
  font-size: 10px;
  color: #52c41a;
  font-weight: 500;
}

.scheme-desc {
  font-size: 11px;
  color: #8c8c8c;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.scheme-meta {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  color: #595959;
}

.scheme-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.scheme-item:hover .scheme-actions {
  opacity: 1;
}

.icon-btn {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: #8c8c8c;
  cursor: pointer;
  transition: all 0.2s ease;
}

.icon-btn:hover {
  background: rgba(24, 144, 255, 0.2);
  color: #91d5ff;
}

.icon-btn.danger:hover {
  background: rgba(245, 34, 45, 0.2);
  color: #ff7875;
}

.icon-btn svg {
  width: 13px;
  height: 13px;
}

.empty-state {
  padding: 20px;
  text-align: center;
  font-size: 12px;
  color: #595959;
}

.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  backdrop-filter: blur(2px);
}

.dialog {
  width: 360px;
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  overflow: hidden;
}

.dialog-header {
  padding: 14px 20px;
  background: linear-gradient(90deg, rgba(24, 144, 255, 0.15) 0%, transparent 100%);
  border-bottom: 1px solid var(--border-color);
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

.dialog-body {
  padding: 16px 20px;
}

.form-item {
  margin-bottom: 14px;
}

.form-item:last-child {
  margin-bottom: 0;
}

.form-item label {
  display: block;
  font-size: 12px;
  color: #8c8c8c;
  margin-bottom: 6px;
}

.form-item input,
.form-item textarea {
  width: 100%;
  padding: 8px 12px;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  color: #fff;
  font-size: 13px;
  outline: none;
  transition: all 0.2s ease;
  font-family: inherit;
  box-sizing: border-box;
  resize: vertical;
}

.form-item input:focus,
.form-item textarea:focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.15);
}

.confirm-text {
  font-size: 13px;
  color: #d9d9d9;
  margin: 0 0 8px 0;
}

.confirm-tip {
  font-size: 11px;
  color: #8c8c8c;
  margin: 0;
}

.template-info {
  font-size: 12px;
  color: #8c8c8c;
  margin: 0 0 14px 0;
  padding: 8px 12px;
  background: rgba(250, 173, 20, 0.1);
  border-radius: 4px;
  color: #faad14;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}
</style>
