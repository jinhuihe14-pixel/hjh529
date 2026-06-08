import * as THREE from 'three'
import { SceneEngine } from '../core/SceneEngine'
import { createEnvironment } from './Environment'
import { createAllWorkshops, workshopConfigs } from './WorkshopBuilder'
import { createDeviceWithData, generateDevicePositions, getDeviceColor } from './DeviceBuilder'
import { createPipeline, createFlowAnimation, setPipelineStatus, generatePipelineData } from './PipelineBuilder'
import type { DeviceData, PipelineData, WorkshopData, DeviceStatus } from '@/types'
import { useSceneStore } from '@/store/scene'

export interface FlowAnimationController {
  update: (delta: number) => void
  dispose: () => void
}

export class SceneBuilder {
  private engine: SceneEngine
  private store: ReturnType<typeof useSceneStore>
  private flowAnimations: Map<string, FlowAnimationController> = new Map()
  private deviceMeshes: Map<string, THREE.Object3D> = new Map()
  private pipelineGroups: Map<string, THREE.Group> = new Map()
  private deviceAnimationHandlers: Map<string, (delta: number) => void> = new Map()

  constructor(engine: SceneEngine) {
    this.engine = engine
    this.store = useSceneStore()
  }

  async build(): Promise<void> {
    this.store.setLoadingProgress(0)

    await this.buildEnvironment()
    this.store.setLoadingProgress(20)

    await this.buildWorkshops()
    this.store.setLoadingProgress(50)

    await this.buildDevices()
    this.store.setLoadingProgress(75)

    await this.buildPipelines()
    this.store.setLoadingProgress(90)

    await this.buildSecurityPoints()
    this.store.setLoadingProgress(100)

    this.store.setSceneLoaded(true)
  }

  private async buildEnvironment(): Promise<void> {
    const environment = createEnvironment()
    this.engine.addObject('environment', environment, 'terrain')
  }

  private async buildWorkshops(): Promise<void> {
    const { group, configs } = createAllWorkshops()
    this.engine.addObject('workshops-group', group, 'building')

    for (const config of configs) {
      this.store.setWorkshop(config.id, config)
    }

    const layer = {
      id: 'layer-buildings',
      name: '建筑',
      category: 'building' as const,
      visible: true,
      objectIds: ['workshops-group']
    }
    this.store.setLayer(layer.id, layer)
  }

  private async buildDevices(): Promise<void> {
    const deviceDatas = generateDevicePositions()
    const deviceGroup = new THREE.Group()
    deviceGroup.name = 'devices-group'

    for (const data of deviceDatas) {
      this.store.setDevice(data.id, data)
      
      const deviceMesh = createDeviceWithData(data)
      deviceGroup.add(deviceMesh)
      this.deviceMeshes.set(data.id, deviceMesh)
      this.engine.registerDeviceObject(data.id, deviceMesh)
      
      this.setupDeviceAnimation(data.id, deviceMesh)
    }

    this.engine.addObject('devices-group', deviceGroup, 'equipment')

    const layer = {
      id: 'layer-equipment',
      name: '设备',
      category: 'equipment' as const,
      visible: true,
      objectIds: ['devices-group']
    }
    this.store.setLayer(layer.id, layer)
  }

  private async buildPipelines(): Promise<void> {
    const pipelineDatas = generatePipelineData()
    const pipelineGroup = new THREE.Group()
    pipelineGroup.name = 'pipelines-group'

    for (const data of pipelineDatas) {
      this.store.setPipeline(data.id, data)
      
      const pipelineMesh = createPipeline(data.path, data.diameter, data.type)
      pipelineMesh.name = data.id
      pipelineMesh.userData = { pipelineId: data.id, pipelineData: data }
      pipelineGroup.add(pipelineMesh)
      this.pipelineGroups.set(data.id, pipelineMesh)
      this.engine.registerPipelineObject(data.id, pipelineMesh)

      const flowAnim = createFlowAnimation(pipelineMesh, data.flowRate / 50)
      this.flowAnimations.set(data.id, flowAnim)
    }

    this.engine.addObject('pipelines-group', pipelineGroup, 'pipeline')

    const layer = {
      id: 'layer-pipelines',
      name: '管线',
      category: 'pipeline' as const,
      visible: true,
      objectIds: ['pipelines-group']
    }
    this.store.setLayer(layer.id, layer)

    this.engine.animationLoop.addCallback((delta) => {
      for (const anim of this.flowAnimations.values()) {
        anim.update(delta)
      }
      this.updateDeviceAnimations(delta)
    })
  }

  private async buildSecurityPoints(): Promise<void> {
    const securityGroup = new THREE.Group()
    securityGroup.name = 'security-group'

    const cameraPositions = [
      { x: -180, y: 25, z: -90 },
      { x: 180, y: 25, z: -90 },
      { x: -180, y: 25, z: 90 },
      { x: 180, y: 25, z: 90 },
      { x: 0, y: 35, z: 0 },
      { x: -90, y: 20, z: -90 },
      { x: 90, y: 20, z: 50 }
    ]

    for (let i = 0; i < cameraPositions.length; i++) {
      const pos = cameraPositions[i]
      const camera = this.createSecurityCamera(i + 1)
      camera.position.set(pos.x, pos.y, pos.z)
      securityGroup.add(camera)
    }

    this.engine.addObject('security-group', securityGroup, 'security')

    const layer = {
      id: 'layer-security',
      name: '安防',
      category: 'security' as const,
      visible: true,
      objectIds: ['security-group']
    }
    this.store.setLayer(layer.id, layer)
  }

  private createSecurityCamera(id: number): THREE.Group {
    const group = new THREE.Group()
    group.name = `camera-${id}`
    group.userData = { type: 'securityCamera', id: `cam-${id}` }

    const poleMaterial = new THREE.MeshStandardMaterial({
      color: 0x555555,
      roughness: 0.6,
      metalness: 0.5
    })

    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: 0x333333,
      roughness: 0.4,
      metalness: 0.7
    })

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.2, 8, 8),
      poleMaterial
    )
    pole.position.y = -4
    pole.castShadow = true
    group.add(pole)

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.8, 1),
      bodyMaterial
    )
    body.position.y = 0
    body.castShadow = true
    group.add(body)

    const lens = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 16, 12),
      new THREE.MeshStandardMaterial({
        color: 0x1890ff,
        emissive: 0x1890ff,
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.8
      })
    )
    lens.position.set(0.6, 0, 0)
    group.add(lens)

    const statusLight = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 8, 6),
      new THREE.MeshStandardMaterial({
        color: 0xff0000,
        emissive: 0xff0000,
        emissiveIntensity: 0.8
      })
    )
    statusLight.position.set(0, 0.6, 0)
    statusLight.userData.isStatusLight = true
    group.add(statusLight)

    return group
  }

  private setupDeviceAnimation(deviceId: string, deviceMesh: THREE.Object3D): void {
    const device = this.store.devices.get(deviceId)
    if (!device) return

    const rotatingParts: THREE.Object3D[] = []
    
    deviceMesh.traverse((child) => {
      if (child.userData.isFan || child.userData.isBlade) {
        rotatingParts.push(child)
      }
    })

    if (rotatingParts.length > 0) {
      const speed = 2 + Math.random() * 2
      const handler = (delta: number) => {
        const deviceData = this.store.devices.get(deviceId)
        if (!deviceData || deviceData.status === 'offline') return
        
        const speedMultiplier = deviceData.status === 'alarm' ? 1.5 : 1
        for (const part of rotatingParts) {
          part.rotation.y += delta * speed * speedMultiplier
        }
      }
      this.deviceAnimationHandlers.set(deviceId, handler)
    }
  }

  private updateDeviceAnimations(delta: number): void {
    for (const handler of this.deviceAnimationHandlers.values()) {
      handler(delta)
    }
  }

  updateDeviceStatus(deviceId: string, status: DeviceStatus): void {
    const deviceMesh = this.deviceMeshes.get(deviceId)
    if (!deviceMesh) return

    const statusColors: Record<DeviceStatus, number> = {
      normal: 0x52c41a,
      warning: 0xfaad14,
      alarm: 0xf5222d,
      offline: 0x8c8c8c
    }

    const device = this.store.devices.get(deviceId)
    const baseColor = device ? getDeviceColor(device.type) : 0x888888

    deviceMesh.traverse((child) => {
      if ((child as THREE.Mesh).isMesh && !child.userData.isStatusLight) {
        const mesh = child as THREE.Mesh
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        for (const mat of materials) {
          if (mat instanceof THREE.MeshStandardMaterial && mat.emissive) {
            mat.emissive.setHex(statusColors[status])
            mat.emissiveIntensity = status === 'alarm' ? 0.6 : status === 'warning' ? 0.4 : 0.1
          }
        }
      }
    })

    if (status === 'alarm' || status === 'warning') {
      this.startDeviceBlink(deviceId, status)
    } else {
      this.stopDeviceBlink(deviceId)
    }
  }

  private blinkingDevices: Map<string, { interval: number; intensity: number }> = new Map()

  private startDeviceBlink(deviceId: string, status: DeviceStatus): void {
    if (this.blinkingDevices.has(deviceId)) return

    const deviceMesh = this.deviceMeshes.get(deviceId)
    if (!deviceMesh) return

    let visible = true
    const interval = window.setInterval(() => {
      visible = !visible
      deviceMesh.traverse((child) => {
        if ((child as THREE.Mesh).isMesh && !child.userData.isStatusLight) {
          const mesh = child as THREE.Mesh
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
          for (const mat of materials) {
            if (mat instanceof THREE.MeshStandardMaterial) {
              mat.emissiveIntensity = visible ? (status === 'alarm' ? 0.8 : 0.5) : 0.1
            }
          }
        }
      })
    }, status === 'alarm' ? 300 : 600)

    this.blinkingDevices.set(deviceId, { interval, intensity: status === 'alarm' ? 0.8 : 0.5 })
  }

  private stopDeviceBlink(deviceId: string): void {
    const blinkData = this.blinkingDevices.get(deviceId)
    if (blinkData) {
      clearInterval(blinkData.interval)
      this.blinkingDevices.delete(deviceId)
    }

    const deviceMesh = this.deviceMeshes.get(deviceId)
    if (deviceMesh) {
      deviceMesh.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
          for (const mat of materials) {
            if (mat instanceof THREE.MeshStandardMaterial) {
              mat.emissiveIntensity = 0.1
            }
          }
        }
      })
    }
  }

  updatePipelineStatus(pipelineId: string, status: DeviceStatus): void {
    const pipelineGroup = this.pipelineGroups.get(pipelineId)
    if (pipelineGroup) {
      setPipelineStatus(pipelineGroup, status)
    }
  }

  highlightDevice(deviceId: string, highlight: boolean = true): void {
    const deviceMesh = this.deviceMeshes.get(deviceId)
    if (!deviceMesh) return

    deviceMesh.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        if (highlight) {
          mesh.scale.set(1.1, 1.1, 1.1)
        } else {
          mesh.scale.set(1, 1, 1)
        }
      }
    })
  }

  getDevicePosition(deviceId: string): THREE.Vector3 | null {
    const deviceMesh = this.deviceMeshes.get(deviceId)
    if (deviceMesh) {
      return deviceMesh.position.clone()
    }
    return null
  }

  dispose(): void {
    for (const anim of this.flowAnimations.values()) {
      anim.dispose()
    }
    this.flowAnimations.clear()

    for (const blinkData of this.blinkingDevices.values()) {
      clearInterval(blinkData.interval)
    }
    this.blinkingDevices.clear()
  }
}
