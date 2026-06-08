import * as THREE from 'three'
import { createScene, createCamera, createRenderer, setupLights, onResize } from './SceneSetup'
import { CameraController } from './CameraController'
import { FirstPersonController } from './FirstPersonController'
import { RaycasterManager } from './RaycasterManager'
import { AnimationLoop } from './AnimationLoop'

export type ControlMode = 'orbit' | 'firstPerson'

export class SceneEngine {
  public scene: THREE.Scene
  public camera: THREE.PerspectiveCamera
  public renderer: THREE.WebGLRenderer
  public cameraController: CameraController
  public firstPersonController: FirstPersonController
  public raycaster: RaycasterManager
  public animationLoop: AnimationLoop
  public container: HTMLElement
  
  private controlMode: ControlMode = 'orbit'
  private boundOnResize: () => void
  private objectIdMap: Map<string, THREE.Object3D> = new Map()
  private deviceObjects: Map<string, THREE.Object3D> = new Map()
  private pipelineObjects: Map<string, THREE.Object3D> = new Map()
  private layerObjects: Map<string, THREE.Object3D[]> = new Map()

  constructor(container: HTMLElement) {
    this.container = container
    
    this.scene = createScene()
    this.camera = createCamera(container)
    this.renderer = createRenderer(container)
    
    this.cameraController = new CameraController(this.camera, container)
    this.firstPersonController = new FirstPersonController(this.camera, this.scene, container)
    this.raycaster = new RaycasterManager(this.camera, container)
    this.animationLoop = new AnimationLoop()
    
    this.boundOnResize = () => this.handleResize()
    
    this.setup()
  }

  private setup(): void {
    setupLights(this.scene)
    
    window.addEventListener('resize', this.boundOnResize)
    
    this.animationLoop.addCallback((delta, elapsed) => {
      this.update(delta, elapsed)
      this.render()
    })
    
    this.firstPersonController.setOnLockChange((locked) => {
      if (!locked && this.controlMode === 'firstPerson') {
        this.setControlMode('orbit')
      }
    })
  }

  private update(delta: number, elapsed: number): void {
    if (this.controlMode === 'orbit') {
      this.cameraController.update()
    } else {
      this.firstPersonController.update(delta)
    }
  }

  private render(): void {
    this.renderer.render(this.scene, this.camera)
  }

  start(): void {
    this.animationLoop.start()
  }

  stop(): void {
    this.animationLoop.stop()
  }

  private handleResize(): void {
    onResize(this.camera, this.renderer, this.container)
  }

  setControlMode(mode: ControlMode): void {
    this.controlMode = mode
    
    if (mode === 'orbit') {
      this.firstPersonController.unlock()
      this.cameraController.setEnabled(true)
    } else {
      this.cameraController.setEnabled(false)
      this.firstPersonController.lock()
    }
  }

  getControlMode(): ControlMode {
    return this.controlMode
  }

  addObject(id: string, object: THREE.Object3D, category?: string): void {
    this.scene.add(object)
    this.objectIdMap.set(id, object)
    
    if (category) {
      if (!this.layerObjects.has(category)) {
        this.layerObjects.set(category, [])
      }
      this.layerObjects.get(category)!.push(object)
    }
  }

  removeObject(id: string): void {
    const object = this.objectIdMap.get(id)
    if (object) {
      this.scene.remove(object)
      this.objectIdMap.delete(id)
      
      for (const [, objects] of this.layerObjects) {
        const index = objects.indexOf(object)
        if (index > -1) {
          objects.splice(index, 1)
        }
      }
      
      this.disposeObject(object)
    }
  }

  private disposeObject(object: THREE.Object3D): void {
    object.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        mesh.geometry.dispose()
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach(m => m.dispose())
        } else {
          mesh.material.dispose()
        }
      }
    })
  }

  getObjectById(id: string): THREE.Object3D | undefined {
    return this.objectIdMap.get(id)
  }

  registerDeviceObject(deviceId: string, object: THREE.Object3D): void {
    this.deviceObjects.set(deviceId, object)
  }

  getDeviceObject(deviceId: string): THREE.Object3D | undefined {
    return this.deviceObjects.get(deviceId)
  }

  getAllDeviceObjects(): Map<string, THREE.Object3D> {
    return this.deviceObjects
  }

  registerPipelineObject(pipelineId: string, object: THREE.Object3D): void {
    this.pipelineObjects.set(pipelineId, object)
  }

  getPipelineObject(pipelineId: string): THREE.Object3D | undefined {
    return this.pipelineObjects.get(pipelineId)
  }

  setLayerVisible(layerId: string, visible: boolean): void {
    const objects = this.layerObjects.get(layerId)
    if (objects) {
      for (const obj of objects) {
        obj.visible = visible
      }
    }
  }

  setCategoryVisible(category: string, visible: boolean): void {
    const objects = this.layerObjects.get(category)
    if (objects) {
      for (const obj of objects) {
        obj.visible = visible
      }
    }
  }

  flyTo(
    position: { x: number; y: number; z: number },
    target: { x: number; y: number; z: number },
    duration: number = 2.0,
    onComplete?: () => void
  ): void {
    if (this.controlMode === 'orbit') {
      this.cameraController.flyTo(position, target, duration, onComplete)
    }
  }

  takeScreenshot(): string {
    this.renderer.render(this.scene, this.camera)
    return this.renderer.domElement.toDataURL('image/png')
  }

  setFov(fov: number): void {
    this.camera.fov = fov
    this.camera.updateProjectionMatrix()
  }

  getFov(): number {
    return this.camera.fov
  }

  setPixelRatio(ratio: number): void {
    this.renderer.setPixelRatio(ratio)
  }

  setShadowsEnabled(enabled: boolean): void {
    this.renderer.shadowMap.enabled = enabled
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh
        mesh.castShadow = enabled
        mesh.receiveShadow = enabled
      }
    })
  }

  setAntialias(enabled: boolean): void {
    const currentPixelRatio = this.renderer.getPixelRatio()
    this.renderer.dispose()
    this.renderer = new THREE.WebGLRenderer({
      antialias: enabled,
      alpha: true,
      powerPreference: 'high-performance'
    })
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight)
    this.renderer.setPixelRatio(currentPixelRatio)
    this.container.innerHTML = ''
    this.container.appendChild(this.renderer.domElement)
  }

  getStats(): { objects: number; triangles: number; textures: number } {
    let objects = 0
    let triangles = 0
    let textures = 0
    
    this.scene.traverse((obj) => {
      objects++
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh
        if (mesh.geometry) {
          if (mesh.geometry.index) {
            triangles += mesh.geometry.index.count / 3
          } else if (mesh.geometry.attributes.position) {
            triangles += mesh.geometry.attributes.position.count / 3
          }
        }
        if (mesh.material) {
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
          for (const mat of materials) {
            if ((mat as any).map) textures++
            if ((mat as any).normalMap) textures++
            if ((mat as any).roughnessMap) textures++
            if ((mat as any).metalnessMap) textures++
          }
        }
      }
    })
    
    return { objects, triangles: Math.floor(triangles), textures }
  }

  dispose(): void {
    this.animationLoop.dispose()
    this.cameraController.dispose()
    this.firstPersonController.dispose()
    this.raycaster.dispose()
    this.renderer.dispose()
    window.removeEventListener('resize', this.boundOnResize)
    
    this.scene.traverse((obj) => {
      this.disposeObject(obj)
    })
  }
}
