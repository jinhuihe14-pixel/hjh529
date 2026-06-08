import * as THREE from 'three'
import type { CameraViewPreset, InspectionRoute, Position3D, FavoriteView } from '@/types'
import { SceneEngine } from '../core/SceneEngine'
import { useSceneStore } from '@/store/scene'
import { useSchemeStore } from '@/store/scheme'

export class ViewController {
  private engine: SceneEngine
  private store: ReturnType<typeof useSceneStore>
  private schemeStore: ReturnType<typeof useSchemeStore>
  private viewPresets: CameraViewPreset[] = []
  private inspectionRoutes: InspectionRoute[] = []
  private isOnRoute: boolean = false
  private currentRouteIndex: number = 0
  private currentPointIndex: number = 0
  private routeProgress: number = 0
  private routeSpeed: number = 50
  private onRouteComplete?: () => void

  private defaultPosition: Position3D = { x: 180, y: 150, z: 180 }
  private defaultTarget: Position3D = { x: 0, y: 10, z: 0 }

  constructor(engine: SceneEngine) {
    this.engine = engine
    this.store = useSceneStore()
    this.schemeStore = useSchemeStore()
    this.initializeViewPresets()
    this.initializeInspectionRoutes()
  }

  private initializeViewPresets(): void {
    this.viewPresets = [
      {
        name: '全景视图',
        position: { x: 180, y: 150, z: 180 },
        target: { x: 0, y: 10, z: 0 }
      },
      {
        name: '俯视图',
        position: { x: 0, y: 250, z: 0.01 },
        target: { x: 0, y: 0, z: 0 }
      },
      {
        name: '一号车间',
        position: { x: -80, y: 60, z: -120 },
        target: { x: -80, y: 10, z: -60 }
      },
      {
        name: '二号车间',
        position: { x: 30, y: 70, z: -130 },
        target: { x: 30, y: 10, z: -60 }
      },
      {
        name: '三号车间',
        position: { x: -120, y: 50, z: 100 },
        target: { x: -80, y: 10, z: 50 }
      },
      {
        name: '四号车间',
        position: { x: 80, y: 60, z: 100 },
        target: { x: 30, y: 10, z: 50 }
      },
      {
        name: '储罐区',
        position: { x: -200, y: 50, z: 0 },
        target: { x: -160, y: 10, z: 0 }
      },
      {
        name: '动力区',
        position: { x: 180, y: 60, z: 0 },
        target: { x: 150, y: 15, z: 0 }
      }
    ]
  }

  private initializeInspectionRoutes(): void {
    this.inspectionRoutes = [
      {
        id: 'route-1',
        name: '主巡检路线',
        duration: 60,
        points: [
          { x: 150, y: 80, z: 150 },
          { x: 0, y: 60, z: 150 },
          { x: -150, y: 60, z: 100 },
          { x: -150, y: 60, z: -100 },
          { x: 0, y: 80, z: -100 },
          { x: 100, y: 60, z: -50 },
          { x: 150, y: 60, z: 50 },
          { x: 150, y: 80, z: 150 }
        ]
      },
      {
        id: 'route-2',
        name: '车间巡检路线',
        duration: 45,
        points: [
          { x: -80, y: 50, z: -100 },
          { x: -80, y: 50, z: -60 },
          { x: -80, y: 50, z: -20 },
          { x: -80, y: 50, z: 20 },
          { x: -80, y: 50, z: 60 },
          { x: 30, y: 60, z: 60 },
          { x: 30, y: 60, z: 20 },
          { x: 30, y: 60, z: -20 },
          { x: 30, y: 60, z: -60 },
          { x: -80, y: 50, z: -100 }
        ]
      },
      {
        id: 'route-3',
        name: '管线巡检路线',
        duration: 30,
        points: [
          { x: -180, y: 20, z: 0 },
          { x: -140, y: 20, z: 0 },
          { x: -100, y: 25, z: -30 },
          { x: -60, y: 25, z: -30 },
          { x: -20, y: 20, z: 0 },
          { x: 20, y: 20, z: 30 },
          { x: 60, y: 25, z: 50 },
          { x: 100, y: 30, z: 30 }
        ]
      }
    ]
  }

  getViewPresets(): CameraViewPreset[] {
    return this.viewPresets
  }

  getInspectionRoutes(): InspectionRoute[] {
    return this.inspectionRoutes
  }

  goToView(presetName: string, duration: number = 2.0, onComplete?: () => void): boolean {
    const preset = this.viewPresets.find(p => p.name === presetName)
    if (!preset) return false

    this.store.currentViewPreset = presetName
    this.engine.flyTo(preset.position, preset.target, duration, onComplete)
    
    return true
  }

  goToPosition(
    position: Position3D,
    target: Position3D,
    duration: number = 2.0,
    onComplete?: () => void
  ): void {
    this.engine.flyTo(position, target, duration, onComplete)
  }

  focusOnDevice(deviceId: string, duration: number = 2.0, onComplete?: () => void): boolean {
    const device = this.store.devices.get(deviceId)
    if (!device) return false

    const targetPos = {
      x: device.position.x,
      y: device.position.y + 5,
      z: device.position.z
    }
    const cameraPos = {
      x: device.position.x + 20,
      y: device.position.y + 15,
      z: device.position.z + 20
    }

    this.store.selectDevice(deviceId)
    this.engine.flyTo(cameraPos, targetPos, duration, onComplete)
    
    return true
  }

  startInspection(routeId: string, onComplete?: () => void): boolean {
    const route = this.inspectionRoutes.find(r => r.id === routeId)
    if (!route || route.points.length < 2) return false

    this.isOnRoute = true
    this.currentRouteIndex = this.inspectionRoutes.indexOf(route)
    this.currentPointIndex = 0
    this.routeProgress = 0
    this.routeSpeed = 30
    this.onRouteComplete = onComplete

    this.store.startInspection(routeId)
    
    this.engine.cameraController.flyTo(
      route.points[0],
      route.points[1],
      1.5,
      () => {
        this.engine.animationLoop.addCallback(this.updateRoute.bind(this))
      }
    )

    return true
  }

  private updateRoute(delta: number): void {
    if (!this.isOnRoute) return

    const route = this.inspectionRoutes[this.currentRouteIndex]
    if (!route) return

    const points = route.points
    const currentPoint = points[this.currentPointIndex]
    const nextPoint = points[this.currentPointIndex + 1]

    if (!nextPoint) {
      this.stopInspection()
      return
    }

    const segmentLength = this.distance3D(currentPoint, nextPoint)
    const moveDistance = this.routeSpeed * delta
    
    this.routeProgress += moveDistance / segmentLength

    if (this.routeProgress >= 1) {
      this.routeProgress = 0
      this.currentPointIndex++
      
      if (this.currentPointIndex >= points.length - 1) {
        this.stopInspection()
        return
      }
    }

    const t = this.routeProgress
    const newPos = {
      x: currentPoint.x + (nextPoint.x - currentPoint.x) * t,
      y: currentPoint.y + (nextPoint.y - currentPoint.y) * t,
      z: currentPoint.z + (nextPoint.z - currentPoint.z) * t
    }

    const lookAhead = Math.min(t + 0.1, 1)
    const lookTarget = {
      x: currentPoint.x + (nextPoint.x - currentPoint.x) * lookAhead,
      y: currentPoint.y + (nextPoint.y - currentPoint.y) * lookAhead - 5,
      z: currentPoint.z + (nextPoint.z - currentPoint.z) * lookAhead
    }

    this.engine.cameraController.setPosition(newPos.x, newPos.y, newPos.z)
    this.engine.cameraController.setTarget(lookTarget.x, lookTarget.y, lookTarget.z)
  }

  private distance3D(a: Position3D, b: Position3D): number {
    const dx = b.x - a.x
    const dy = b.y - a.y
    const dz = b.z - a.z
    return Math.sqrt(dx * dx + dy * dy + dz * dz)
  }

  stopInspection(): void {
    if (!this.isOnRoute) return

    this.isOnRoute = false
    this.engine.animationLoop.removeCallback(this.updateRoute.bind(this))
    this.store.stopInspection()

    if (this.onRouteComplete) {
      this.onRouteComplete()
      this.onRouteComplete = undefined
    }
  }

  isInspecting(): boolean {
    return this.isOnRoute
  }

  setRouteSpeed(speed: number): void {
    this.routeSpeed = speed
  }

  resetView(): void {
    this.engine.cameraController.reset()
  }

  toggleFullscreen(): void {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
    } else {
      document.exitFullscreen()
    }
  }

  setZoom(level: number): void {
    const camera = this.engine.camera
    const controls = this.engine.cameraController.getControls()
    const direction = new THREE.Vector3()
    camera.getWorldDirection(direction)
    
    const currentDistance = camera.position.distanceTo(controls.target)
    const targetDistance = Math.max(5, Math.min(500, level))
    
    const ratio = targetDistance / currentDistance
    const newPos = controls.target.clone().add(
      direction.multiplyScalar(-targetDistance)
    )
    
    camera.position.copy(newPos)
  }

  getZoom(): number {
    return this.engine.camera.position.distanceTo(this.engine.cameraController.getTarget())
  }

  setDefaultView(position: Position3D, target: Position3D): void {
    this.defaultPosition = { ...position }
    this.defaultTarget = { ...target }
  }

  resetToDefault(duration: number = 1.5): void {
    this.engine.flyTo(this.defaultPosition, this.defaultTarget, duration)
  }

  getCurrentView(): { position: Position3D; target: Position3D; fov: number } {
    const cameraPos = this.engine.camera.position
    const target = this.engine.cameraController.getTarget()
    return {
      position: { x: cameraPos.x, y: cameraPos.y, z: cameraPos.z },
      target: { x: target.x, y: target.y, z: target.z },
      fov: this.engine.camera.fov
    }
  }

  saveCurrentViewAsFavorite(name: string): FavoriteView {
    const { position, target, fov } = this.getCurrentView()
    return this.schemeStore.addFavoriteView(name, position, target, fov)
  }

  goToFavoriteView(viewId: string, duration: number = 1.5): boolean {
    const view = this.schemeStore.getFavoriteViewById(viewId)
    if (!view) return false

    this.engine.flyTo(view.position, view.target, duration)
    if (view.fov !== undefined) {
      this.engine.setFov(view.fov)
    }
    return true
  }

  deleteFavoriteView(viewId: string): boolean {
    return this.schemeStore.removeFavoriteView(viewId)
  }

  renameFavoriteView(viewId: string, newName: string): boolean {
    return this.schemeStore.renameFavoriteView(viewId, newName)
  }

  getFavoriteViews(): FavoriteView[] {
    return this.schemeStore.sortedFavoriteViews
  }
}
