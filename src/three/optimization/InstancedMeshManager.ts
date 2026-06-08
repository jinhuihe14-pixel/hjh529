import * as THREE from 'three'

export interface InstanceItem {
  id: string
  position: THREE.Vector3
  rotation?: THREE.Euler
  scale?: THREE.Vector3
  color?: THREE.Color
  data?: any
}

export class InstancedMeshManager {
  private instancedMeshes: Map<string, THREE.InstancedMesh> = new Map()
  private instanceData: Map<string, InstanceItem[]> = new Map()
  private dummy = new THREE.Object3D()
  private scene: THREE.Scene
  private maxInstances: number

  constructor(scene: THREE.Scene, maxInstances: number = 1000) {
    this.scene = scene
    this.maxInstances = maxInstances
  }

  createInstancedMesh(
    id: string,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    items: InstanceItem[]
  ): THREE.InstancedMesh {
    const count = Math.min(items.length, this.maxInstances)
    const instancedMesh = new THREE.InstancedMesh(geometry, material, count)
    instancedMesh.name = id
    instancedMesh.castShadow = true
    instancedMesh.receiveShadow = true
    instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)

    if (material instanceof THREE.MeshStandardMaterial && material.vertexColors) {
      const colors = new Float32Array(count * 3)
      for (let i = 0; i < count; i++) {
        const color = items[i].color || new THREE.Color(0xffffff)
        colors[i * 3] = color.r
        colors[i * 3 + 1] = color.g
        colors[i * 3 + 2] = color.b
      }
      instancedMesh.instanceColor = new THREE.InstancedBufferAttribute(colors, 3)
    }

    this.updateInstances(instancedMesh, items)
    this.instancedMeshes.set(id, instancedMesh)
    this.instanceData.set(id, items)
    this.scene.add(instancedMesh)

    return instancedMesh
  }

  private updateInstances(mesh: THREE.InstancedMesh, items: InstanceItem[]): void {
    const count = Math.min(items.length, mesh.count)
    
    for (let i = 0; i < count; i++) {
      const item = items[i]
      this.dummy.position.copy(item.position)
      
      if (item.rotation) {
        this.dummy.rotation.copy(item.rotation)
      }
      
      if (item.scale) {
        this.dummy.scale.copy(item.scale)
      } else {
        this.dummy.scale.set(1, 1, 1)
      }
      
      this.dummy.updateMatrix()
      mesh.setMatrixAt(i, this.dummy.matrix)
    }
    
    mesh.instanceMatrix.needsUpdate = true
    
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true
    }
  }

  updateInstance(id: string, index: number, item: InstanceItem): void {
    const mesh = this.instancedMeshes.get(id)
    if (!mesh || index >= mesh.count) return

    const items = this.instanceData.get(id)
    if (items && items[index]) {
      items[index] = item
      
      this.dummy.position.copy(item.position)
      if (item.rotation) {
        this.dummy.rotation.copy(item.rotation)
      }
      if (item.scale) {
        this.dummy.scale.copy(item.scale)
      } else {
        this.dummy.scale.set(1, 1, 1)
      }
      this.dummy.updateMatrix()
      mesh.setMatrixAt(index, this.dummy.matrix)
      mesh.instanceMatrix.needsUpdate = true

      if (mesh.instanceColor && item.color) {
        const colors = mesh.instanceColor.array as Float32Array
        colors[index * 3] = item.color.r
        colors[index * 3 + 1] = item.color.g
        colors[index * 3 + 2] = item.color.b
        mesh.instanceColor.needsUpdate = true
      }
    }
  }

  updateInstanceColor(id: string, index: number, color: THREE.Color): void {
    const mesh = this.instancedMeshes.get(id)
    if (!mesh || !mesh.instanceColor || index >= mesh.count) return

    const colors = mesh.instanceColor.array as Float32Array
    colors[index * 3] = color.r
    colors[index * 3 + 1] = color.g
    colors[index * 3 + 2] = color.b
    mesh.instanceColor.needsUpdate = true

    const items = this.instanceData.get(id)
    if (items && items[index]) {
      items[index].color = color
    }
  }

  getInstancedMesh(id: string): THREE.InstancedMesh | undefined {
    return this.instancedMeshes.get(id)
  }

  getInstanceData(id: string): InstanceItem[] | undefined {
    return this.instanceData.get(id)
  }

  setVisible(id: string, visible: boolean): void {
    const mesh = this.instancedMeshes.get(id)
    if (mesh) {
      mesh.visible = visible
    }
  }

  raycast(
    id: string,
    raycaster: THREE.Raycaster,
    intersects: THREE.Intersection[]
  ): void {
    const mesh = this.instancedMeshes.get(id)
    if (mesh && mesh.visible) {
      mesh.raycast(raycaster, intersects)
    }
  }

  dispose(): void {
    for (const mesh of this.instancedMeshes.values()) {
      this.scene.remove(mesh)
      mesh.geometry.dispose()
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach(m => m.dispose())
      } else {
        mesh.material.dispose()
      }
      if (mesh.instanceColor) {
        mesh.instanceColor = null as any
      }
    }
    this.instancedMeshes.clear()
    this.instanceData.clear()
  }
}
