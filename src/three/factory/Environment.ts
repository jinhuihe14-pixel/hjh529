import * as THREE from 'three'

export function createGround(size: number = 400): THREE.Mesh {
  const geometry = new THREE.PlaneGeometry(size, size, 50, 50)
  
  const positions = geometry.attributes.position
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const y = positions.getY(i)
    const noise = Math.sin(x * 0.02) * Math.cos(y * 0.02) * 0.5
    positions.setZ(i, noise)
  }
  geometry.computeVertexNormals()

  const material = new THREE.MeshStandardMaterial({
    color: 0x2a3a4a,
    roughness: 0.9,
    metalness: 0.1
  })

  const ground = new THREE.Mesh(geometry, material)
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  ground.name = 'ground'

  return ground
}

export function createGrid(size: number = 400, divisions: number = 40): THREE.GridHelper {
  const grid = new THREE.GridHelper(size, divisions, 0x1890ff, 0x1a2a3a)
  grid.position.y = 0.01
  grid.material.transparent = true
  grid.material.opacity = 0.3
  grid.name = 'grid'
  return grid
}

export function createRoads(): THREE.Group {
  const group = new THREE.Group()
  group.name = 'roads'

  const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0x3a4a5a,
    roughness: 0.8,
    metalness: 0.2
  })

  const mainRoadWidth = 8
  const roadLength = 380

  const road1 = new THREE.Mesh(
    new THREE.BoxGeometry(roadLength, 0.1, mainRoadWidth),
    roadMaterial
  )
  road1.position.set(0, 0.05, 0)
  road1.receiveShadow = true
  group.add(road1)

  const road2 = new THREE.Mesh(
    new THREE.BoxGeometry(mainRoadWidth, 0.1, roadLength),
    roadMaterial
  )
  road2.position.set(0, 0.05, 0)
  road2.receiveShadow = true
  group.add(road2)

  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue
    const horizontalRoad = new THREE.Mesh(
      new THREE.BoxGeometry(roadLength, 0.08, 6),
      roadMaterial
    )
    horizontalRoad.position.set(0, 0.04, i * 45)
    horizontalRoad.receiveShadow = true
    group.add(horizontalRoad)

    const verticalRoad = new THREE.Mesh(
      new THREE.BoxGeometry(6, 0.08, roadLength),
      roadMaterial
    )
    verticalRoad.position.set(i * 45, 0.04, 0)
    verticalRoad.receiveShadow = true
    group.add(verticalRoad)
  }

  return group
}

export function createFence(): THREE.Group {
  const group = new THREE.Group()
  group.name = 'fence'

  const fenceMaterial = new THREE.MeshStandardMaterial({
    color: 0x5a6a7a,
    roughness: 0.7,
    metalness: 0.3
  })

  const postGeometry = new THREE.CylinderGeometry(0.2, 0.25, 4, 8)
  const railGeometry = new THREE.BoxGeometry(0.15, 0.15, 10)

  const size = 195
  const spacing = 10

  for (let x = -size; x <= size; x += spacing) {
    const post = new THREE.Mesh(postGeometry, fenceMaterial)
    post.position.set(x, 2, size)
    post.castShadow = true
    group.add(post)

    const post2 = post.clone()
    post2.position.set(x, 2, -size)
    group.add(post2)
  }

  for (let z = -size; z <= size; z += spacing) {
    const post = new THREE.Mesh(postGeometry, fenceMaterial)
    post.position.set(size, 2, z)
    post.castShadow = true
    group.add(post)

    const post2 = post.clone()
    post2.position.set(-size, 2, z)
    group.add(post2)
  }

  for (let y = 1; y <= 3; y++) {
    for (let x = -size; x < size; x += 10) {
      const rail = new THREE.Mesh(railGeometry, fenceMaterial)
      rail.position.set(x + 5, y, size)
      rail.castShadow = true
      group.add(rail)

      const rail2 = rail.clone()
      rail2.position.set(x + 5, y, -size)
      group.add(rail2)
    }

    for (let z = -size; z < size; z += 10) {
      const rail = new THREE.Mesh(railGeometry, fenceMaterial)
      rail.rotation.y = Math.PI / 2
      rail.position.set(size, y, z + 5)
      rail.castShadow = true
      group.add(rail)

      const rail2 = rail.clone()
      rail2.position.set(-size, y, z + 5)
      group.add(rail2)
    }
  }

  return group
}

export function createEnvironment(): THREE.Group {
  const group = new THREE.Group()
  group.name = 'environment'

  group.add(createGround())
  group.add(createGrid())
  group.add(createRoads())
  group.add(createFence())

  return group
}
