import * as THREE from 'three'
import { SceneEngine } from '../core/SceneEngine'
import { useSceneStore } from '@/store/scene'

export class SelectionTool {
  private engine: SceneEngine
  private store: ReturnType<typeof useSceneStore>
  private isSelecting: boolean = false
  private selectionStart: THREE.Vector2 = new THREE.Vector2()
  private selectionEnd: THREE.Vector2 = new THREE.Vector2()
  private selectionBox: HTMLDivElement | null = null
  private selectedObjects: Set<string> = new Set()
  private onSelectionChange?: (selectedIds: string[]) => void

  constructor(engine: SceneEngine) {
    this.engine = engine
    this.store = useSceneStore()
    this.setupSelectionBox()
  }

  private setupSelectionBox(): void {
    this.selectionBox = document.createElement('div')
    this.selectionBox.style.position = 'absolute'
    this.selectionBox.style.border = '2px solid #1890ff'
    this.selectionBox.style.backgroundColor = 'rgba(24, 144, 255, 0.1)'
    this.selectionBox.style.pointerEvents = 'none'
    this.selectionBox.style.display = 'none'
    this.selectionBox.style.zIndex = '1000'
    this.engine.container.appendChild(this.selectionBox)
  }

  startSelection(screenX: number, screenY: number): void {
    this.isSelecting = true
    this.selectionStart.set(screenX, screenY)
    this.selectionEnd.set(screenX, screenY)
    this.selectedObjects.clear()
    this.store.clearSelection()

    if (this.selectionBox) {
      this.selectionBox.style.display = 'block'
      this.updateSelectionBox()
    }
  }

  updateSelection(screenX: number, screenY: number): void {
    if (!this.isSelecting) return
    
    this.selectionEnd.set(screenX, screenY)
    this.updateSelectionBox()
  }

  endSelection(): string[] {
    if (!this.isSelecting) return []
    
    this.isSelecting = false
    
    if (this.selectionBox) {
      this.selectionBox.style.display = 'none'
    }

    const selectedDeviceIds = this.performBoxSelection()
    
    for (const id of selectedDeviceIds) {
      this.selectedObjects.add(id)
      this.store.toggleDeviceSelection(id)
    }

    if (this.onSelectionChange) {
      this.onSelectionChange(Array.from(this.selectedObjects))
    }

    return selectedDeviceIds
  }

  private updateSelectionBox(): void {
    if (!this.selectionBox) return

    const left = Math.min(this.selectionStart.x, this.selectionEnd.x)
    const top = Math.min(this.selectionStart.y, this.selectionEnd.y)
    const width = Math.abs(this.selectionEnd.x - this.selectionStart.x)
    const height = Math.abs(this.selectionEnd.y - this.selectionStart.y)

    this.selectionBox.style.left = `${left}px`
    this.selectionBox.style.top = `${top}px`
    this.selectionBox.style.width = `${width}px`
    this.selectionBox.style.height = `${height}px`
  }

  private performBoxSelection(): string[] {
    const selectedIds: string[] = []

    const xMin = Math.min(this.selectionStart.x, this.selectionEnd.x)
    const xMax = Math.max(this.selectionStart.x, this.selectionEnd.x)
    const yMin = Math.min(this.selectionStart.y, this.selectionEnd.y)
    const yMax = Math.max(this.selectionStart.y, this.selectionEnd.y)

    const rect = this.engine.container.getBoundingClientRect()
    const ndcMin = new THREE.Vector2(
      ((xMin - rect.left) / rect.width) * 2 - 1,
      -((yMin - rect.top) / rect.height) * 2 + 1
    )
    const ndcMax = new THREE.Vector2(
      ((xMax - rect.left) / rect.width) * 2 - 1,
      -((yMax - rect.top) / rect.height) * 2 + 1
    )

    const deviceObjects = this.engine.getAllDeviceObjects()
    
    for (const [deviceId, object] of deviceObjects) {
      if (!object.visible) continue

      const screenPos = this.worldToScreen(object.position)
      if (screenPos) {
        const screenX = screenPos.x + rect.left
        const screenY = screenPos.y + rect.top
        
        if (screenX >= xMin && screenX <= xMax && screenY >= yMin && screenY <= yMax) {
          selectedIds.push(deviceId)
        }
      }
    }

    return selectedIds
  }

  private worldToScreen(position: THREE.Vector3): THREE.Vector2 | null {
    const vector = position.clone().project(this.engine.camera)
    
    if (vector.z > 1 || vector.z < -1) return null
    
    const rect = this.engine.container.getBoundingClientRect()
    return new THREE.Vector2(
      (vector.x + 1) / 2 * rect.width,
      (-vector.y + 1) / 2 * rect.height
    )
  }

  clearSelection(): void {
    this.selectedObjects.clear()
    this.store.clearSelection()
    
    if (this.onSelectionChange) {
      this.onSelectionChange([])
    }
  }

  getSelectedObjects(): string[] {
    return Array.from(this.selectedObjects)
  }

  isSelectionActive(): boolean {
    return this.isSelecting
  }

  setOnSelectionChange(callback: (selectedIds: string[]) => void): void {
    this.onSelectionChange = callback
  }

  dispose(): void {
    if (this.selectionBox && this.selectionBox.parentNode) {
      this.selectionBox.parentNode.removeChild(this.selectionBox)
    }
    this.selectedObjects.clear()
  }
}
