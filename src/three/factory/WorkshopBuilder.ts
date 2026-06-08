import * as THREE from 'three'
import type { WorkshopData } from '@/types'

export const workshopConfigs: WorkshopData[] = [
  {
    id: 'workshop-1',
    name: '一号装配车间',
    position: { x: -80, y: 0, z: -60 },
    size: { width: 60, height: 25, depth: 80 },
    color: '#3a6ea5',
    devices: []
  },
  {
    id: 'workshop-2',
    name: '二号加工车间',
    position: { x: 30, y: 0, z: -60 },
    size: { width: 70, height: 30, depth: 80 },
    color: '#4a7ab5',
    devices: []
  },
  {
    id: 'workshop-3',
    name: '三号铸造车间',
    position: { x: -80, y: 0, z: 50 },
    size: { width: 60, height: 20, depth: 70 },
    color: '#8b6914',
    devices: []
  },
  {
    id: 'workshop-4',
    name: '四号动力车间',
    position: { x: 30, y: 0, z: 50 },
    size: { width: 70, height: 35, depth: 60 },
    color: '#5a8ac5',
    devices: []
  },
  {
    id: 'workshop-5',
    name: '五号仓储中心',
    position: { x: -140, y: 0, z: 0 },
    size: { width: 40, height: 15, depth: 60 },
    color: '#6a7a8a',
    devices: []
  },
  {
    id: 'workshop-6',
    name: '六号研发中心',
    position: { x: 100, y: 0, z: 0 },
    size: { width: 50, height: 40, depth: 50 },
    color: '#2a5a8a',
    devices: []
  }
]

export function createWorkshop(config: WorkshopData): THREE.Group {
  const group = new THREE.Group()
  group.name = config.id
  group.position.set(config.position.x, config.position.y, config.position.z)
  group.userData = { type: 'workshop', id: config.id, name: config.name }

  const { width, height, depth } = config.size

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(config.color),
    roughness: 0.7,
    metalness: 0.2
  })

  const roofMaterial = new THREE.MeshStandardMaterial({
    color: 0x2a3a4a,
    roughness: 0.6,
    metalness: 0.3
  })

  const windowMaterial = new THREE.MeshStandardMaterial({
    color: 0x87ceeb,
    transparent: true,
    opacity: 0.5,
    roughness: 0.1,
    metalness: 0.9
  })

  const bodyGeometry = new THREE.BoxGeometry(width, height, depth)
  const body = new THREE.Mesh(bodyGeometry, wallMaterial)
  body.position.y = height / 2
  body.castShadow = true
  body.receiveShadow = true
  group.add(body)

  const roofGeometry = new THREE.BoxGeometry(width + 2, 1.5, depth + 2)
  const roof = new THREE.Mesh(roofGeometry, roofMaterial)
  roof.position.y = height + 0.75
  roof.castShadow = true
  group.add(roof)

  const windowRows = Math.floor(height / 8)
  const windowCols = Math.floor(width / 12)
  const windowWidth = 4
  const windowHeight = 3

  for (let row = 0; row < windowRows; row++) {
    for (let col = 0; col < windowCols; col++) {
      const window = new THREE.Mesh(
        new THREE.BoxGeometry(windowWidth, windowHeight, 0.3),
        windowMaterial
      )
      window.position.set(
        -width / 2 + 6 + col * (width - 12) / (windowCols - 1 || 1),
        5 + row * 8,
        depth / 2 + 0.1
      )
      group.add(window)

      const windowBack = window.clone()
      windowBack.position.z = -depth / 2 - 0.1
      group.add(windowBack)
    }
  }

  const sideWindowRows = Math.floor(height / 8)
  const sideWindowCols = Math.floor(depth / 15)
  
  for (let row = 0; row < sideWindowRows; row++) {
    for (let col = 0; col < sideWindowCols; col++) {
      const window = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, windowHeight, windowWidth),
        windowMaterial
      )
      window.position.set(
        width / 2 + 0.1,
        5 + row * 8,
        -depth / 2 + 8 + col * (depth - 16) / (sideWindowCols - 1 || 1)
      )
      group.add(window)

      const windowLeft = window.clone()
      windowLeft.position.x = -width / 2 - 0.1
      group.add(windowLeft)
    }
  }

  const doorGeometry = new THREE.BoxGeometry(8, 10, 0.5)
  const doorMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a5a6a,
    roughness: 0.8,
    metalness: 0.2
  })
  const door = new THREE.Mesh(doorGeometry, doorMaterial)
  door.position.set(0, 5, depth / 2 + 0.25)
  door.castShadow = true
  group.add(door)

  for (let i = 0; i < 3; i++) {
    const vent = new THREE.Mesh(
      new THREE.BoxGeometry(12, 2, 3),
      roofMaterial
    )
    vent.position.set(-20 + i * 20, height + 2.5, 0)
    vent.castShadow = true
    group.add(vent)
  }

  return group
}

export function createAllWorkshops(): { group: THREE.Group; configs: WorkshopData[] } {
  const group = new THREE.Group()
  group.name = 'workshops'

  for (const config of workshopConfigs) {
    const workshop = createWorkshop(config)
    group.add(workshop)
  }

  return { group, configs: workshopConfigs }
}
