import * as THREE from 'three'
import type { DeviceType } from '@/types'

export class LODManager {
  private lodObjects: Map<string, THREE.LOD> = new Map()
  private camera: THREE.Camera
  private scene: THREE.Scene

  constructor(camera: THREE.Camera, scene: THREE.Scene) {
    this.camera = camera
    this.scene = scene
  }

  createDeviceLOD(
    id: string,
    type: DeviceType,
    position: THREE.Vector3,
    detailLevels: Array<{ distance: number; object: THREE.Object3D }>
  ): THREE.LOD {
    const lod = new THREE.LOD()
    lod.name = id
    
    for (const level of detailLevels) {
      lod.addLevel(level.object, level.distance)
    }
    
    lod.position.copy(position)
    lod.userData = { deviceId: id, deviceType: type }
    
    this.lodObjects.set(id, lod)
    this.scene.add(lod)
    
    return lod
  }

  update(): void {
    for (const lod of this.lodObjects.values()) {
      lod.update(this.camera)
    }
  }

  getLOD(id: string): THREE.LOD | undefined {
    return this.lodObjects.get(id)
  }

  getCurrentLevel(id: string): number {
    const lod = this.lodObjects.get(id)
    if (!lod) return 0
    return lod.getCurrentLevel()
  }

  setObjectVisibility(id: string, visible: boolean): void {
    const lod = this.lodObjects.get(id)
    if (lod) {
      lod.visible = visible
    }
  }

  dispose(): void {
    for (const lod of this.lodObjects.values()) {
      this.scene.remove(lod)
      lod.levels.forEach(level => {
        level.object.traverse((child) => {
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
      })
    }
    this.lodObjects.clear()
  }
}

export function createLowPolyDevice(type: DeviceType): THREE.Group {
  const group = new THREE.Group()
  
  const colors: Record<DeviceType, number> = {
    motor: 0x4a90d9,
    pump: 0x52c41a,
    reactor: 0x722ed1,
    tank: 0xfa8c16,
    compressor: 0x13c2c2,
    boiler: 0xf5222d,
    valve: 0xeb2f96,
    sensor: 0xa0d911
  }
  
  const material = new THREE.MeshStandardMaterial({
    color: colors[type] || 0x888888,
    roughness: 0.8,
    metalness: 0.2
  })

  const sizes: Record<DeviceType, { w: number; h: number; d: number }> = {
    motor: { w: 4, h: 4, d: 3 },
    pump: { w: 4, h: 4, d: 4 },
    reactor: { w: 6, h: 12, d: 6 },
    tank: { w: 8, h: 14, d: 8 },
    compressor: { w: 8, h: 4, d: 3 },
    boiler: { w: 8, h: 16, d: 8 },
    valve: { w: 2, h: 3, d: 2 },
    sensor: { w: 1, h: 2, d: 1 }
  }

  const size = sizes[type] || { w: 3, h: 3, d: 3 }
  const geometry = new THREE.BoxGeometry(size.w, size.h, size.d)
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.y = size.h / 2
  mesh.castShadow = true
  mesh.receiveShadow = true
  group.add(mesh)

  return group
}

export function createMediumDevice(type: DeviceType): THREE.Group {
  return createLowPolyDevice(type)
}
