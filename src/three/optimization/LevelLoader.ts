import * as THREE from 'three'
import { SceneEngine } from '../core/SceneEngine'

export interface LevelOfDetailConfig {
  near: number
  medium: number
  far: number
}

export interface ChunkConfig {
  size: number
  maxLoadedChunks: number
}

export class LevelLoader {
  private engine: SceneEngine
  private camera: THREE.Camera
  private scene: THREE.Scene
  private loadedChunks: Set<string> = new Set()
  private loadingChunks: Set<string> = new Set()
  private chunkSize: number = 50
  private maxLoadedChunks: number = 100
  private lodDistance: LevelOfDetailConfig = { near: 30, medium: 100, far: 200 }
  private frameCount: number = 0
  private updateInterval: number = 30
  private onChunkLoadCallback?: (chunkId: string) => Promise<void>
  private onChunkUnloadCallback?: (chunkId: string) => void

  constructor(engine: SceneEngine) {
    this.engine = engine
    this.camera = engine.camera
    this.scene = engine.scene
  }

  setChunkSize(size: number): void {
    this.chunkSize = size
  }

  setMaxLoadedChunks(max: number): void {
    this.maxLoadedChunks = max
  }

  setLODDistance(config: LevelOfDetailConfig): void {
    this.lodDistance = config
  }

  setUpdateInterval(frames: number): void {
    this.updateInterval = frames
  }

  setOnChunkLoad(callback: (chunkId: string) => Promise<void>): void {
    this.onChunkLoadCallback = callback
  }

  setOnChunkUnload(callback: (chunkId: string) => void): void {
    this.onChunkUnloadCallback = callback
  }

  update(): void {
    this.frameCount++
    if (this.frameCount < this.updateInterval) return
    this.frameCount = 0

    const cameraPos = this.camera.position
    const chunkX = Math.floor(cameraPos.x / this.chunkSize)
    const chunkZ = Math.floor(cameraPos.z / this.chunkSize)

    const visibleChunks = new Set<string>()
    const viewRange = 3

    for (let dx = -viewRange; dx <= viewRange; dx++) {
      for (let dz = -viewRange; dz <= viewRange; dz++) {
        const chunkId = `${chunkX + dx},${chunkZ + dz}`
        visibleChunks.add(chunkId)
      }
    }

    for (const chunkId of visibleChunks) {
      if (!this.loadedChunks.has(chunkId) && !this.loadingChunks.has(chunkId)) {
        this.loadChunk(chunkId)
      }
    }

    const chunksToUnload: string[] = []
    for (const chunkId of this.loadedChunks) {
      if (!visibleChunks.has(chunkId)) {
        chunksToUnload.push(chunkId)
      }
    }

    if (this.loadedChunks.size > this.maxLoadedChunks) {
      const sortedChunks = Array.from(this.loadedChunks).sort((a, b) => {
        const distA = this.getChunkDistance(a, cameraPos)
        const distB = this.getChunkDistance(b, cameraPos)
        return distB - distA
      })
      
      const excess = this.loadedChunks.size - this.maxLoadedChunks
      for (let i = 0; i < excess && i < sortedChunks.length; i++) {
        if (!chunksToUnload.includes(sortedChunks[i])) {
          chunksToUnload.push(sortedChunks[i])
        }
      }
    }

    for (const chunkId of chunksToUnload) {
      this.unloadChunk(chunkId)
    }
  }

  private getChunkDistance(chunkId: string, cameraPos: THREE.Vector3): number {
    const [x, z] = chunkId.split(',').map(Number)
    const chunkCenterX = (x + 0.5) * this.chunkSize
    const chunkCenterZ = (z + 0.5) * this.chunkSize
    const dx = chunkCenterX - cameraPos.x
    const dz = chunkCenterZ - cameraPos.z
    return Math.sqrt(dx * dx + dz * dz)
  }

  private async loadChunk(chunkId: string): Promise<void> {
    if (this.loadingChunks.has(chunkId)) return
    
    this.loadingChunks.add(chunkId)
    
    try {
      if (this.onChunkLoadCallback) {
        await this.onChunkLoadCallback(chunkId)
      }
      this.loadedChunks.add(chunkId)
    } catch (e) {
      console.error(`Failed to load chunk ${chunkId}:`, e)
    } finally {
      this.loadingChunks.delete(chunkId)
    }
  }

  private unloadChunk(chunkId: string): void {
    if (!this.loadedChunks.has(chunkId)) return
    
    this.loadedChunks.delete(chunkId)
    
    if (this.onChunkUnloadCallback) {
      this.onChunkUnloadCallback(chunkId)
    }
  }

  isChunkLoaded(chunkId: string): boolean {
    return this.loadedChunks.has(chunkId)
  }

  getLoadedChunkCount(): number {
    return this.loadedChunks.size
  }

  getCurrentChunk(): string {
    const cameraPos = this.camera.position
    const chunkX = Math.floor(cameraPos.x / this.chunkSize)
    const chunkZ = Math.floor(cameraPos.z / this.chunkSize)
    return `${chunkX},${chunkZ}`
  }

  getLODLevel(position: THREE.Vector3): 'near' | 'medium' | 'far' {
    const distance = this.camera.position.distanceTo(position)
    if (distance < this.lodDistance.near) return 'near'
    if (distance < this.lodDistance.medium) return 'medium'
    return 'far'
  }

  dispose(): void {
    for (const chunkId of this.loadedChunks) {
      if (this.onChunkUnloadCallback) {
        this.onChunkUnloadCallback(chunkId)
      }
    }
    this.loadedChunks.clear()
    this.loadingChunks.clear()
  }
}

export class PerformanceMonitor {
  private fps: number = 60
  private frameTime: number = 0
  private drawCalls: number = 0
  private triangles: number = 0
  private memoryInfo: { geometries: number; textures: number; programs: number } = {
    geometries: 0,
    textures: 0,
    programs: 0
  }
  private qualityLevel: 'high' | 'medium' | 'low' = 'high'
  private renderer: THREE.WebGLRenderer | null = null
  private lastFpsUpdate: number = 0
  private frameCount: number = 0
  private fpsUpdateInterval: number = 1000
  private autoQuality: boolean = false
  private onQualityChange?: (level: 'high' | 'medium' | 'low') => void

  setRenderer(renderer: THREE.WebGLRenderer): void {
    this.renderer = renderer
  }

  setAutoQuality(enabled: boolean): void {
    this.autoQuality = enabled
  }

  setOnQualityChange(callback: (level: 'high' | 'medium' | 'low') => void): void {
    this.onQualityChange = callback
  }

  update(delta: number): void {
    this.frameCount++
    this.frameTime = delta * 1000

    const now = performance.now()
    if (now - this.lastFpsUpdate >= this.fpsUpdateInterval) {
      this.fps = Math.round(this.frameCount * 1000 / (now - this.lastFpsUpdate))
      this.frameCount = 0
      this.lastFpsUpdate = now

      if (this.autoQuality) {
        this.adjustQuality()
      }
    }

    if (this.renderer && this.renderer.info) {
      this.drawCalls = this.renderer.info.render.calls
      this.triangles = this.renderer.info.render.triangles
      this.memoryInfo = {
        geometries: this.renderer.info.memory.geometries,
        textures: this.renderer.info.memory.textures,
        programs: this.renderer.info.programs?.length || 0
      }
    }
  }

  private adjustQuality(): void {
    if (this.fps < 30 && this.qualityLevel !== 'low') {
      this.qualityLevel = this.qualityLevel === 'high' ? 'medium' : 'low'
      if (this.onQualityChange) {
        this.onQualityChange(this.qualityLevel)
      }
    } else if (this.fps > 55 && this.qualityLevel !== 'high') {
      this.qualityLevel = this.qualityLevel === 'low' ? 'medium' : 'high'
      if (this.onQualityChange) {
        this.onQualityChange(this.qualityLevel)
      }
    }
  }

  getStats() {
    return {
      fps: this.fps,
      frameTime: this.frameTime,
      drawCalls: this.drawCalls,
      triangles: this.triangles,
      memory: this.memoryInfo,
      qualityLevel: this.qualityLevel
    }
  }

  getQualityLevel(): 'high' | 'medium' | 'low' {
    return this.qualityLevel
  }

  setQualityLevel(level: 'high' | 'medium' | 'low'): void {
    this.qualityLevel = level
    if (this.onQualityChange) {
      this.onQualityChange(level)
    }
  }
}
