import * as THREE from 'three'
import type { DeviceType, DeviceData, DeviceMetric, Position3D } from '@/types'

const deviceColors: Record<DeviceType, number> = {
  motor: 0x4a90d9,
  pump: 0x52c41a,
  reactor: 0x722ed1,
  tank: 0xfa8c16,
  compressor: 0x13c2c2,
  boiler: 0xf5222d,
  valve: 0xeb2f96,
  sensor: 0xa0d911
}

function createMotor(): THREE.Group {
  const group = new THREE.Group()
  
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: deviceColors.motor,
    roughness: 0.4,
    metalness: 0.7
  })
  
  const endCapMaterial = new THREE.MeshStandardMaterial({
    color: 0x333333,
    roughness: 0.3,
    metalness: 0.8
  })

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5, 2.5, 5, 32),
    bodyMaterial
  )
  body.rotation.z = Math.PI / 2
  body.castShadow = true
  body.receiveShadow = true
  group.add(body)

  const frontCap = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 2.5, 0.8, 32),
    endCapMaterial
  )
  frontCap.rotation.z = Math.PI / 2
  frontCap.position.x = 2.9
  frontCap.castShadow = true
  group.add(frontCap)

  const backCap = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5, 2.8, 0.8, 32),
    endCapMaterial
  )
  backCap.rotation.z = Math.PI / 2
  backCap.position.x = -2.9
  backCap.castShadow = true
  group.add(backCap)

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 3, 16),
    new THREE.MeshStandardMaterial({ color: 0x666666, roughness: 0.2, metalness: 0.9 })
  )
  shaft.rotation.z = Math.PI / 2
  shaft.position.x = 4.5
  group.add(shaft)

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(6, 1, 3),
    new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.6, metalness: 0.5 })
  )
  base.position.y = -3
  base.castShadow = true
  base.receiveShadow = true
  group.add(base)

  const fanHoles = 5
  for (let i = 0; i < fanHoles; i++) {
    const angle = (i / fanHoles) * Math.PI * 2
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.1, 1.5),
      bodyMaterial
    )
    fin.position.set(-2.8, Math.cos(angle) * 2, Math.sin(angle) * 2)
    fin.rotation.x = angle
    fin.userData.isFan = true
    group.add(fin)
  }

  return group
}

function createPump(): THREE.Group {
  const group = new THREE.Group()
  
  const pumpMaterial = new THREE.MeshStandardMaterial({
    color: deviceColors.pump,
    roughness: 0.5,
    metalness: 0.6
  })

  const body = new THREE.Mesh(
    new THREE.SphereGeometry(2.5, 32, 24),
    pumpMaterial
  )
  body.scale.set(1, 0.9, 1)
  body.castShadow = true
  body.receiveShadow = true
  group.add(body)

  const inlet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.8, 0.8, 3, 16),
    new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.4, metalness: 0.7 })
  )
  inlet.position.set(0, 2.5, 0)
  inlet.castShadow = true
  group.add(inlet)

  const outlet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.8, 0.8, 3, 16),
    new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.4, metalness: 0.7 })
  )
  outlet.rotation.z = Math.PI / 2
  outlet.position.set(3, 0, 0)
  outlet.castShadow = true
  group.add(outlet)

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(6, 1.5, 4),
    new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.6, metalness: 0.5 })
  )
  base.position.y = -3.5
  base.castShadow = true
  base.receiveShadow = true
  group.add(base)

  const motor = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.5, 3, 24),
    new THREE.MeshStandardMaterial({ color: 0x666666, roughness: 0.4, metalness: 0.6 })
  )
  motor.rotation.z = Math.PI / 2
  motor.position.set(-3, 0, 0)
  motor.castShadow = true
  group.add(motor)

  return group
}

function createReactor(): THREE.Group {
  const group = new THREE.Group()
  
  const reactorMaterial = new THREE.MeshStandardMaterial({
    color: deviceColors.reactor,
    roughness: 0.6,
    metalness: 0.5
  })
  
  const metalMaterial = new THREE.MeshStandardMaterial({
    color: 0x888888,
    roughness: 0.3,
    metalness: 0.8
  })

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(4, 4, 10, 32),
    reactorMaterial
  )
  body.position.y = 5
  body.castShadow = true
  body.receiveShadow = true
  group.add(body)

  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(3, 4, 2, 32),
    metalMaterial
  )
  top.position.y = 11
  top.castShadow = true
  group.add(top)

  const bottom = new THREE.Mesh(
    new THREE.CylinderGeometry(4, 3, 2, 32),
    metalMaterial
  )
  bottom.position.y = 1
  bottom.castShadow = true
  group.add(bottom)

  for (let i = 0; i < 3; i++) {
    const pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.4, 4, 12),
      metalMaterial
    )
    pipe.position.set(Math.cos(i * Math.PI * 2 / 3) * 4.5, 7 + i * 1.5, Math.sin(i * Math.PI * 2 / 3) * 4.5)
    pipe.rotation.x = Math.PI / 2
    pipe.castShadow = true
    group.add(pipe)
  }

  const topPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.6, 5, 12),
    metalMaterial
  )
  topPipe.position.y = 14.5
  topPipe.castShadow = true
  group.add(topPipe)

  const supportLegs = 4
  for (let i = 0; i < supportLegs; i++) {
    const angle = (i / supportLegs) * Math.PI * 2
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.6, 5, 12),
      metalMaterial
    )
    leg.position.set(Math.cos(angle) * 3.5, 2.5, Math.sin(angle) * 3.5)
    leg.castShadow = true
    group.add(leg)
  }

  const agitateur = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 8, 8),
    metalMaterial
  )
  agitateur.position.y = 6
  group.add(agitateur)

  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(2, 0.2, 0.4),
      metalMaterial
    )
    blade.position.set(0, 3 + i * 2, 0)
    blade.rotation.y = i * Math.PI / 4
    blade.userData.isBlade = true
    group.add(blade)
  }

  return group
}

function createTank(): THREE.Group {
  const group = new THREE.Group()
  
  const tankMaterial = new THREE.MeshStandardMaterial({
    color: deviceColors.tank,
    roughness: 0.7,
    metalness: 0.3
  })
  
  const metalMaterial = new THREE.MeshStandardMaterial({
    color: 0x777777,
    roughness: 0.4,
    metalness: 0.6
  })

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(5, 5, 12, 32),
    tankMaterial
  )
  body.position.y = 6
  body.castShadow = true
  body.receiveShadow = true
  group.add(body)

  const top = new THREE.Mesh(
    new THREE.SphereGeometry(5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    tankMaterial
  )
  top.position.y = 12
  top.castShadow = true
  group.add(top)

  const bottom = new THREE.Mesh(
    new THREE.SphereGeometry(5, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    tankMaterial
  )
  bottom.position.y = 0
  bottom.castShadow = true
  group.add(bottom)

  const stairs = new THREE.Mesh(
    new THREE.BoxGeometry(1, 11, 1.5),
    new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.6, metalness: 0.5 })
  )
  stairs.position.set(5.5, 5.5, 0)
  group.add(stairs)

  for (let i = 0; i < 10; i++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.2, 1),
      metalMaterial
    )
    step.position.set(5.8, 1 + i * 1.1, 0)
    group.add(step)
  }

  const platform = new THREE.Mesh(
    new THREE.TorusGeometry(5.5, 0.5, 8, 32, Math.PI * 1.5),
    metalMaterial
  )
  platform.rotation.x = Math.PI / 2
  platform.position.y = 10
  group.add(platform)

  const pipeTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 3, 12),
    metalMaterial
  )
  pipeTop.position.set(2, 16, 0)
  pipeTop.castShadow = true
  group.add(pipeTop)

  return group
}

function createCompressor(): THREE.Group {
  const group = new THREE.Group()
  
  const compressorMaterial = new THREE.MeshStandardMaterial({
    color: deviceColors.compressor,
    roughness: 0.4,
    metalness: 0.7
  })
  
  const metalMaterial = new THREE.MeshStandardMaterial({
    color: 0x888888,
    roughness: 0.3,
    metalness: 0.8
  })

  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(2, 2, 8, 32),
    compressorMaterial
  )
  tank.rotation.z = Math.PI / 2
  tank.position.y = 2
  tank.castShadow = true
  tank.receiveShadow = true
  group.add(tank)

  const head = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5, 2, 1.5, 32),
    metalMaterial
  )
  head.rotation.z = Math.PI / 2
  head.position.set(4.75, 2, 0)
  head.castShadow = true
  group.add(head)

  const motor = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.5, 4, 24),
    metalMaterial
  )
  motor.rotation.z = Math.PI / 2
  motor.position.set(-4, 2, 0)
  motor.castShadow = true
  group.add(motor)

  const inlet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.6, 2, 12),
    metalMaterial
  )
  inlet.position.set(-5.5, 3, 0)
  inlet.castShadow = true
  group.add(inlet)

  const outlet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 2, 12),
    metalMaterial
  )
  outlet.position.set(4.5, 4.5, 0)
  outlet.castShadow = true
  group.add(outlet)

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(12, 1.5, 4),
    new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.6, metalness: 0.5 })
  )
  base.position.y = -1.25
  base.castShadow = true
  base.receiveShadow = true
  group.add(base)

  return group
}

function createBoiler(): THREE.Group {
  const group = new THREE.Group()
  
  const boilerMaterial = new THREE.MeshStandardMaterial({
    color: deviceColors.boiler,
    roughness: 0.6,
    metalness: 0.4
  })
  
  const metalMaterial = new THREE.MeshStandardMaterial({
    color: 0x777777,
    roughness: 0.3,
    metalness: 0.7
  })

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(4.5, 5, 14, 32),
    boilerMaterial
  )
  body.position.y = 7
  body.castShadow = true
  body.receiveShadow = true
  group.add(body)

  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(3, 4.5, 2, 32),
    metalMaterial
  )
  top.position.y = 15
  top.castShadow = true
  group.add(top)

  const chimney = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 2, 6, 16),
    metalMaterial
  )
  chimney.position.set(0, 19, 0)
  chimney.castShadow = true
  group.add(chimney)

  for (let i = 0; i < 4; i++) {
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.8, 0.8, 10, 16),
      metalMaterial
    )
    tube.position.set(-2.5 + i * 1.7, 7, 4.8)
    tube.castShadow = true
    group.add(tube)
  }

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2.5, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.5, metalness: 0.6 })
  )
  door.position.set(0, 3, 5.1)
  group.add(door)

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(5.5, 6, 2, 32),
    metalMaterial
  )
  base.position.y = 1
  base.castShadow = true
  base.receiveShadow = true
  group.add(base)

  return group
}

function createValve(): THREE.Group {
  const group = new THREE.Group()
  
  const valveMaterial = new THREE.MeshStandardMaterial({
    color: deviceColors.valve,
    roughness: 0.5,
    metalness: 0.6
  })
  
  const metalMaterial = new THREE.MeshStandardMaterial({
    color: 0x999999,
    roughness: 0.3,
    metalness: 0.8
  })

  const body = new THREE.Mesh(
    new THREE.SphereGeometry(1, 24, 16),
    valveMaterial
  )
  body.castShadow = true
  group.add(body)

  const inlet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 1.5, 16),
    metalMaterial
  )
  inlet.position.set(-1.5, 0, 0)
  inlet.rotation.z = Math.PI / 2
  inlet.castShadow = true
  group.add(inlet)

  const outlet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 1.5, 16),
    metalMaterial
  )
  outlet.position.set(1.5, 0, 0)
  outlet.rotation.z = Math.PI / 2
  outlet.castShadow = true
  group.add(outlet)

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 1.5, 12),
    metalMaterial
  )
  stem.position.y = 1.25
  group.add(stem)

  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.6, 0.1, 8, 24),
    metalMaterial
  )
  handle.rotation.x = Math.PI / 2
  handle.position.y = 2
  group.add(handle)

  return group
}

function createSensor(): THREE.Group {
  const group = new THREE.Group()
  
  const sensorMaterial = new THREE.MeshStandardMaterial({
    color: deviceColors.sensor,
    roughness: 0.4,
    metalness: 0.7
  })
  
  const metalMaterial = new THREE.MeshStandardMaterial({
    color: 0x888888,
    roughness: 0.3,
    metalness: 0.8
  })

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.5, 1.2, 16),
    sensorMaterial
  )
  body.castShadow = true
  group.add(body)

  const probe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 1.5, 8),
    metalMaterial
  )
  probe.position.y = -1.35
  group.add(probe)

  const display = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.5, 0.1),
    new THREE.MeshStandardMaterial({ 
      color: 0x00ff00, 
      emissive: 0x00ff00,
      emissiveIntensity: 0.5 
    })
  )
  display.position.set(0, 0.2, 0.4)
  group.add(display)

  return group
}

const deviceCreators: Record<DeviceType, () => THREE.Group> = {
  motor: createMotor,
  pump: createPump,
  reactor: createReactor,
  tank: createTank,
  compressor: createCompressor,
  boiler: createBoiler,
  valve: createValve,
  sensor: createSensor
}

export function createDevice(type: DeviceType): THREE.Group {
  const creator = deviceCreators[type] || createMotor
  const device = creator()
  device.userData.deviceType = type
  return device
}

export function getDeviceColor(type: DeviceType): number {
  return deviceColors[type] || 0x888888
}

export function createDeviceWithData(data: DeviceData): THREE.Group {
  const device = createDevice(data.type)
  device.name = data.id
  device.position.set(data.position.x, data.position.y, data.position.z)
  device.userData = { ...device.userData, deviceId: data.id, deviceData: data }
  return device
}

export function generateDeviceMetrics(type: DeviceType): DeviceMetric[] {
  const metricsMap: Record<DeviceType, DeviceMetric[]> = {
    motor: [
      { name: '转速', value: 1480, unit: 'rpm', range: [0, 3000], warningThreshold: 2500, alarmThreshold: 2800 },
      { name: '温度', value: 65, unit: '°C', range: [0, 120], warningThreshold: 85, alarmThreshold: 100 },
      { name: '电流', value: 45, unit: 'A', range: [0, 100], warningThreshold: 80, alarmThreshold: 90 },
      { name: '振动', value: 2.3, unit: 'mm/s', range: [0, 10], warningThreshold: 6, alarmThreshold: 8 }
    ],
    pump: [
      { name: '流量', value: 120, unit: 'm³/h', range: [0, 200], warningThreshold: 170, alarmThreshold: 190 },
      { name: '压力', value: 0.8, unit: 'MPa', range: [0, 1.6], warningThreshold: 1.3, alarmThreshold: 1.5 },
      { name: '温度', value: 55, unit: '°C', range: [0, 100], warningThreshold: 75, alarmThreshold: 90 },
      { name: '效率', value: 85, unit: '%', range: [0, 100], warningThreshold: 60, alarmThreshold: 50 }
    ],
    reactor: [
      { name: '温度', value: 280, unit: '°C', range: [0, 500], warningThreshold: 400, alarmThreshold: 450 },
      { name: '压力', value: 2.5, unit: 'MPa', range: [0, 5], warningThreshold: 4, alarmThreshold: 4.5 },
      { name: '液位', value: 65, unit: '%', range: [0, 100], warningThreshold: 85, alarmThreshold: 90 },
      { name: '搅拌转速', value: 120, unit: 'rpm', range: [0, 200], warningThreshold: 170, alarmThreshold: 180 }
    ],
    tank: [
      { name: '液位', value: 55, unit: '%', range: [0, 100], warningThreshold: 85, alarmThreshold: 95 },
      { name: '温度', value: 25, unit: '°C', range: [-20, 80], warningThreshold: 60, alarmThreshold: 70 },
      { name: '压力', value: 0.3, unit: 'MPa', range: [0, 1], warningThreshold: 0.7, alarmThreshold: 0.9 },
      { name: '流量', value: 50, unit: 'm³/h', range: [0, 100], warningThreshold: 80, alarmThreshold: 90 }
    ],
    compressor: [
      { name: '排气压力', value: 0.8, unit: 'MPa', range: [0, 1.5], warningThreshold: 1.2, alarmThreshold: 1.4 },
      { name: '排气温度', value: 95, unit: '°C', range: [0, 150], warningThreshold: 120, alarmThreshold: 140 },
      { name: '功率', value: 75, unit: 'kW', range: [0, 120], warningThreshold: 100, alarmThreshold: 110 },
      { name: '振动', value: 3.2, unit: 'mm/s', range: [0, 10], warningThreshold: 6, alarmThreshold: 8 }
    ],
    boiler: [
      { name: '蒸汽温度', value: 350, unit: '°C', range: [0, 500], warningThreshold: 420, alarmThreshold: 460 },
      { name: '蒸汽压力', value: 3.8, unit: 'MPa', range: [0, 6], warningThreshold: 5, alarmThreshold: 5.5 },
      { name: '水位', value: 55, unit: '%', range: [0, 100], warningThreshold: 20, alarmThreshold: 10 },
      { name: '热效率', value: 92, unit: '%', range: [0, 100], warningThreshold: 80, alarmThreshold: 70 }
    ],
    valve: [
      { name: '开度', value: 50, unit: '%', range: [0, 100], warningThreshold: 90, alarmThreshold: 95 },
      { name: '压差', value: 0.2, unit: 'MPa', range: [0, 1], warningThreshold: 0.7, alarmThreshold: 0.9 },
      { name: '泄漏量', value: 0.01, unit: 'm³/h', range: [0, 1], warningThreshold: 0.5, alarmThreshold: 0.8 }
    ],
    sensor: [
      { name: '测量值', value: 50, unit: '单位', range: [0, 100], warningThreshold: 80, alarmThreshold: 90 },
      { name: '信号强度', value: 95, unit: '%', range: [0, 100], warningThreshold: 30, alarmThreshold: 20 }
    ]
  }
  
  return metricsMap[type] || metricsMap.sensor
}

export function generateDevicePositions(): DeviceData[] {
  const devices: DeviceData[] = []
  let deviceIndex = 0

  const workshopLayouts = [
    { id: 'workshop-1', position: { x: -80, y: 0, z: -60 }, size: { width: 60, depth: 80 } },
    { id: 'workshop-2', position: { x: 30, y: 0, z: -60 }, size: { width: 70, depth: 80 } },
    { id: 'workshop-3', position: { x: -80, y: 0, z: 50 }, size: { width: 60, depth: 70 } },
    { id: 'workshop-4', position: { x: 30, y: 0, z: 50 }, size: { width: 70, depth: 60 } }
  ]

  const deviceTypes: DeviceType[] = ['motor', 'pump', 'reactor', 'tank', 'compressor', 'boiler', 'valve', 'sensor']

  for (const workshop of workshopLayouts) {
    const devicesInWorkshop = 6 + Math.floor(Math.random() * 5)
    
    for (let i = 0; i < devicesInWorkshop; i++) {
      const type = deviceTypes[Math.floor(Math.random() * deviceTypes.length)]
      const id = `device-${deviceIndex + 1}`
      const name = `${getDeviceTypeName(type)}-${deviceIndex + 1}`
      
      const posX = workshop.position.x - workshop.size.width / 2 + 10 + Math.random() * (workshop.size.width - 20)
      const posZ = workshop.position.z - workshop.size.depth / 2 + 10 + Math.random() * (workshop.size.depth - 20)
      
      devices.push({
        id,
        name,
        type,
        workshop: workshop.id,
        position: { x: posX, y: 0, z: posZ },
        status: 'normal',
        metrics: generateDeviceMetrics(type),
        lastUpdate: Date.now()
      })
      
      deviceIndex++
    }
  }

  const outdoorDevices = [
    { type: 'tank' as DeviceType, pos: { x: -160, y: 0, z: -50 }, name: '原料储罐-A' },
    { type: 'tank' as DeviceType, pos: { x: -160, y: 0, z: 0 }, name: '原料储罐-B' },
    { type: 'tank' as DeviceType, pos: { x: -160, y: 0, z: 50 }, name: '成品储罐' },
    { type: 'boiler' as DeviceType, pos: { x: 150, y: 0, z: -30 }, name: '动力锅炉' },
    { type: 'compressor' as DeviceType, pos: { x: 150, y: 0, z: 20 }, name: '空气压缩机' },
    { type: 'compressor' as DeviceType, pos: { x: 150, y: 0, z: 50 }, name: '备用压缩机' }
  ]

  for (const deviceCfg of outdoorDevices) {
    const id = `device-${deviceIndex + 1}`
    devices.push({
      id,
      name: deviceCfg.name,
      type: deviceCfg.type,
      workshop: 'outdoor',
      position: deviceCfg.pos,
      status: 'normal',
      metrics: generateDeviceMetrics(deviceCfg.type),
      lastUpdate: Date.now()
    })
    deviceIndex++
  }

  return devices
}

function getDeviceTypeName(type: DeviceType): string {
  const names: Record<DeviceType, string> = {
    motor: '电机',
    pump: '泵组',
    reactor: '反应器',
    tank: '储罐',
    compressor: '压缩机',
    boiler: '锅炉',
    valve: '阀门',
    sensor: '传感器'
  }
  return names[type] || '设备'
}
