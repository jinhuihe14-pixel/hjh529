import * as THREE from 'three'
import type { PipelineData, PipelineType, PipelineNode, Position3D, DeviceStatus } from '@/types'

const pipelineColors: Record<PipelineType, number> = {
  water: 0x1890ff,
  steam: 0xfa8c16,
  gas: 0x52c41a,
  oil: 0x8b4513,
  electric: 0xffd700
}

export function getPipelineColor(type: PipelineType): number {
  return pipelineColors[type] || 0x888888
}

export function createPipeline(path: Position3D[], diameter: number, type: PipelineType): THREE.Group {
  const group = new THREE.Group()
  group.name = 'pipeline'

  const color = getPipelineColor(type)
  const material = new THREE.MeshStandardMaterial({
    color: color,
    roughness: 0.5,
    metalness: 0.7
  })

  const glowMaterial = new THREE.MeshStandardMaterial({
    color: color,
    emissive: color,
    emissiveIntensity: 0.3,
    roughness: 0.3,
    metalness: 0.8
  })

  for (let i = 0; i < path.length - 1; i++) {
    const start = new THREE.Vector3(path[i].x, path[i].y, path[i].z)
    const end = new THREE.Vector3(path[i + 1].x, path[i + 1].y, path[i + 1].z)
    
    const segment = createPipeSegment(start, end, diameter, material)
    group.add(segment)

    const node = createPipeNode(start, diameter * 1.5, glowMaterial)
    node.userData.nodeIndex = i
    node.userData.isPipelineNode = true
    group.add(node)
  }

  const lastPoint = path[path.length - 1]
  const lastNode = createPipeNode(
    new THREE.Vector3(lastPoint.x, lastPoint.y, lastPoint.z),
    diameter * 1.5,
    glowMaterial
  )
  lastNode.userData.nodeIndex = path.length - 1
  lastNode.userData.isPipelineNode = true
  group.add(lastNode)

  return group
}

function createPipeSegment(
  start: THREE.Vector3,
  end: THREE.Vector3,
  diameter: number,
  material: THREE.Material
): THREE.Mesh {
  const direction = new THREE.Vector3().subVectors(end, start)
  const length = direction.length()
  
  const geometry = new THREE.CylinderGeometry(diameter / 2, diameter / 2, length, 16)
  const mesh = new THREE.Mesh(geometry, material)
  
  const midPoint = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5)
  mesh.position.copy(midPoint)
  
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.clone().normalize()
  )
  
  mesh.castShadow = true
  mesh.receiveShadow = true
  
  return mesh
}

function createPipeNode(position: THREE.Vector3, size: number, material: THREE.Material): THREE.Mesh {
  const geometry = new THREE.SphereGeometry(size / 2, 16, 12)
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.copy(position)
  mesh.castShadow = true
  return mesh
}

export function createFlowAnimation(
  pipelineGroup: THREE.Group,
  speed: number = 1.0
): { update: (delta: number) => void; dispose: () => void } {
  const particles: THREE.Mesh[] = []
  const paths: THREE.Vector3[][] = []
  let totalLength = 0
  const particleCount = 15
  let currentOffset = 0

  pipelineGroup.traverse((child) => {
    if (child.userData.nodeIndex !== undefined) {
      // skip nodes
    }
  })

  const segments: { start: THREE.Vector3; end: THREE.Vector3; length: number }[] = []
  
  const children = pipelineGroup.children.filter(c => !c.userData.isPipelineNode)
  
  for (let i = 0; i < children.length; i++) {
    const child = children[i] as THREE.Mesh
    if (child.geometry && child.geometry.type === 'CylinderGeometry') {
      const position = child.position.clone()
      const quaternion = child.quaternion.clone()
      const length = (child.geometry as THREE.CylinderGeometry).parameters.height
      
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(quaternion)
      const start = position.clone().add(up.clone().multiplyScalar(-length / 2))
      const end = position.clone().add(up.clone().multiplyScalar(length / 2))
      
      segments.push({ start, end, length })
      totalLength += length
    }
  }

  const particleMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.8
  })

  for (let i = 0; i < particleCount; i++) {
    const particle = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 8, 6),
      particleMaterial
    )
    particles.push(particle)
    pipelineGroup.add(particle)
  }

  function getPositionAtDistance(distance: number): THREE.Vector3 {
    let accumulated = 0
    for (const segment of segments) {
      if (accumulated + segment.length >= distance) {
        const t = (distance - accumulated) / segment.length
        return segment.start.clone().lerp(segment.end, t)
      }
      accumulated += segment.length
    }
    return segments[segments.length - 1].end.clone()
  }

  function update(delta: number): void {
    currentOffset += delta * speed * 5
    
    for (let i = 0; i < particles.length; i++) {
      const dist = (currentOffset + (i / particles.length) * totalLength) % totalLength
      const pos = getPositionAtDistance(dist)
      particles[i].position.copy(pos)
      
      const opacity = 0.3 + 0.7 * Math.abs(Math.sin((currentOffset + i * 2) * 0.5))
      particleMaterial.opacity = opacity
    }
  }

  function dispose(): void {
    for (const particle of particles) {
      particle.geometry.dispose()
      ;(particle.material as THREE.Material).dispose()
      pipelineGroup.remove(particle)
    }
    particles.length = 0
  }

  return { update, dispose }
}

export function setPipelineStatus(
  pipelineGroup: THREE.Group,
  status: DeviceStatus
): void {
  const statusColors: Record<DeviceStatus, number> = {
    normal: 0x52c41a,
    warning: 0xfaad14,
    alarm: 0xf5222d,
    offline: 0x8c8c8c
  }

  const color = statusColors[status]
  
  pipelineGroup.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      for (const mat of materials) {
        if (mat instanceof THREE.MeshStandardMaterial) {
          if (child.userData.isPipelineNode) {
            mat.emissive.setHex(color)
            mat.emissiveIntensity = status === 'alarm' ? 0.8 : status === 'warning' ? 0.5 : 0.3
          }
          mat.color.setHex(color)
        }
      }
    }
  })
}

export function highlightNode(
  pipelineGroup: THREE.Group,
  nodeIndex: number,
  highlight: boolean = true
): void {
  pipelineGroup.traverse((child) => {
    if (child.userData.nodeIndex === nodeIndex && child.userData.isPipelineNode) {
      const mesh = child as THREE.Mesh
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      for (const mat of materials) {
        if (mat instanceof THREE.MeshStandardMaterial) {
          if (highlight) {
            mat.emissiveIntensity = 1.0
            mesh.scale.set(1.5, 1.5, 1.5)
          } else {
            mat.emissiveIntensity = 0.3
            mesh.scale.set(1, 1, 1)
          }
        }
      }
    }
  })
}

export function generatePipelineData(): PipelineData[] {
  const pipelines: PipelineData[] = []

  const mainWaterPipeline: PipelineData = {
    id: 'pipe-water-main',
    name: '主供水管线',
    type: 'water',
    startPoint: { x: -180, y: 3, z: 0 },
    endPoint: { x: 60, y: 3, z: 0 },
    path: [
      { x: -180, y: 3, z: 0 },
      { x: -140, y: 3, z: 0 },
      { x: -140, y: 3, z: -30 },
      { x: -80, y: 3, z: -30 },
      { x: -80, y: 3, z: 0 },
      { x: -40, y: 3, z: 0 },
      { x: -40, y: 3, z: 50 },
      { x: 30, y: 3, z: 50 },
      { x: 30, y: 3, z: 0 },
      { x: 60, y: 3, z: 0 }
    ],
    diameter: 1.2,
    flowRate: 150,
    pressure: 0.6,
    status: 'normal',
    nodes: []
  }
  pipelines.push(mainWaterPipeline)

  const steamPipeline: PipelineData = {
    id: 'pipe-steam-main',
    name: '蒸汽主管线',
    type: 'steam',
    startPoint: { x: 150, y: 5, z: -30 },
    endPoint: { x: 30, y: 5, z: -60 },
    path: [
      { x: 150, y: 5, z: -30 },
      { x: 100, y: 5, z: -30 },
      { x: 100, y: 5, z: -60 },
      { x: 30, y: 5, z: -60 }
    ],
    diameter: 0.8,
    flowRate: 80,
    pressure: 3.5,
    status: 'normal',
    nodes: []
  }
  pipelines.push(steamPipeline)

  const gasPipeline: PipelineData = {
    id: 'pipe-gas-main',
    name: '燃气管线',
    type: 'gas',
    startPoint: { x: -180, y: 4, z: -80 },
    endPoint: { x: 30, y: 4, z: -60 },
    path: [
      { x: -180, y: 4, z: -80 },
      { x: -80, y: 4, z: -80 },
      { x: -80, y: 4, z: -60 },
      { x: 30, y: 4, z: -60 }
    ],
    diameter: 0.6,
    flowRate: 50,
    pressure: 0.4,
    status: 'normal',
    nodes: []
  }
  pipelines.push(gasPipeline)

  const electricRack: PipelineData = {
    id: 'pipe-electric-main',
    name: '电力桥架',
    type: 'electric',
    startPoint: { x: -100, y: 8, z: -90 },
    endPoint: { x: 80, y: 8, z: 60 },
    path: [
      { x: -100, y: 8, z: -90 },
      { x: -100, y: 8, z: -20 },
      { x: -40, y: 8, z: -20 },
      { x: -40, y: 8, z: 60 },
      { x: 80, y: 8, z: 60 }
    ],
    diameter: 1.5,
    flowRate: 0,
    pressure: 0,
    status: 'normal',
    nodes: []
  }
  pipelines.push(electricRack)

  const workshopWater1: PipelineData = {
    id: 'pipe-water-ws1',
    name: '一号车间分水',
    type: 'water',
    startPoint: { x: -80, y: 3, z: -30 },
    endPoint: { x: -80, y: 3, z: -60 },
    path: [
      { x: -80, y: 3, z: -30 },
      { x: -80, y: 3, z: -60 },
      { x: -60, y: 3, z: -60 }
    ],
    diameter: 0.6,
    flowRate: 40,
    pressure: 0.5,
    status: 'normal',
    nodes: []
  }
  pipelines.push(workshopWater1)

  const workshopWater2: PipelineData = {
    id: 'pipe-water-ws2',
    name: '二号车间分水',
    type: 'water',
    startPoint: { x: 30, y: 3, z: 0 },
    endPoint: { x: 30, y: 3, z: -60 },
    path: [
      { x: 30, y: 3, z: 0 },
      { x: 30, y: 3, z: -60 }
    ],
    diameter: 0.6,
    flowRate: 50,
    pressure: 0.5,
    status: 'normal',
    nodes: []
  }
  pipelines.push(workshopWater2)

  const oilPipeline: PipelineData = {
    id: 'pipe-oil-main',
    name: '润滑油管线',
    type: 'oil',
    startPoint: { x: -160, y: 3.5, z: 50 },
    endPoint: { x: -80, y: 3.5, z: 50 },
    path: [
      { x: -160, y: 3.5, z: 50 },
      { x: -140, y: 3.5, z: 50 },
      { x: -140, y: 3.5, z: 30 },
      { x: -80, y: 3.5, z: 30 },
      { x: -80, y: 3.5, z: 50 }
    ],
    diameter: 0.3,
    flowRate: 10,
    pressure: 0.8,
    status: 'normal',
    nodes: []
  }
  pipelines.push(oilPipeline)

  for (const pipeline of pipelines) {
    pipeline.nodes = generatePipelineNodes(pipeline)
  }

  return pipelines
}

function generatePipelineNodes(pipeline: PipelineData): PipelineNode[] {
  const nodes: PipelineNode[] = []
  const nodeCount = Math.floor(pipeline.path.length / 2) + 1
  
  for (let i = 0; i < nodeCount; i++) {
    const pathIndex = Math.min(i * 2, pipeline.path.length - 1)
    const position = pipeline.path[pathIndex]
    
    const nodeTypes: Array<'valve' | 'sensor' | 'junction' | 'pump'> = ['valve', 'sensor', 'junction', 'pump']
    const type = nodeTypes[i % nodeTypes.length]
    
    nodes.push({
      id: `${pipeline.id}-node-${i}`,
      name: `${pipeline.name}-节点${i + 1}`,
      position: { ...position },
      type,
      status: 'normal'
    })
  }
  
  return nodes
}
