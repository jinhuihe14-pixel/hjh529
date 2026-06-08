import * as THREE from 'three'

export interface PickedObject {
  object: THREE.Object3D
  point: THREE.Vector3
  distance: number
  instanceId?: number
}

export class RaycasterManager {
  private raycaster: THREE.Raycaster
  private mouse: THREE.Vector2
  private camera: THREE.Camera
  private domElement: HTMLElement
  private boundOnMouseMove: (event: MouseEvent) => void
  private hoveredObject: THREE.Object3D | null = null
  private onHoverCallback?: (object: THREE.Object3D | null) => void
  private onClickCallback?: (object: PickedObject | null) => void

  constructor(camera: THREE.Camera, domElement: HTMLElement) {
    this.camera = camera
    this.domElement = domElement
    this.raycaster = new THREE.Raycaster()
    this.raycaster.far = 1000
    this.mouse = new THREE.Vector2()
    this.boundOnMouseMove = this.onMouseMove.bind(this)
    this.setupEventListeners()
  }

  private setupEventListeners(): void {
    this.domElement.addEventListener('mousemove', this.boundOnMouseMove)
    this.domElement.addEventListener('click', this.onClick.bind(this))
  }

  private onMouseMove(event: MouseEvent): void {
    const rect = this.domElement.getBoundingClientRect()
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  }

  private onClick(event: MouseEvent): void {
    if (!this.onClickCallback) return

    const rect = this.domElement.getBoundingClientRect()
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

    const result = this.pickFromMouse(null)
    this.onClickCallback(result)
  }

  pickFromMouse(objects: THREE.Object3D[] | null): PickedObject | null {
    this.raycaster.setFromCamera(this.mouse, this.camera)
    
    let targets: THREE.Object3D[]
    if (objects) {
      targets = objects
    } else {
      targets = [this.camera.parent || this.camera]
    }

    const intersects = this.raycaster.intersectObjects(targets, true)
    
    if (intersects.length > 0) {
      return {
        object: intersects[0].object,
        point: intersects[0].point.clone(),
        distance: intersects[0].distance,
        instanceId: intersects[0].instanceId ?? undefined
      }
    }
    return null
  }

  pickFromPoint(
    x: number,
    y: number,
    objects: THREE.Object3D[] | null
  ): PickedObject | null {
    this.mouse.set(x, y)
    return this.pickFromMouse(objects)
  }

  updateHover(objects: THREE.Object3D[]): void {
    const result = this.pickFromMouse(objects)
    const newHover = result ? result.object : null
    
    if (this.hoveredObject !== newHover) {
      this.hoveredObject = newHover
      if (this.onHoverCallback) {
        this.onHoverCallback(newHover)
      }
    }
  }

  getIntersectsFromBox(
    startScreen: { x: number; y: number },
    endScreen: { x: number; y: number },
    objects: THREE.Object3D[]
  ): THREE.Object3D[] {
    const frustum = new THREE.Frustum()
    const matrix = new THREE.Matrix4()
    
    const xMin = Math.min(startScreen.x, endScreen.x)
    const xMax = Math.max(startScreen.x, endScreen.x)
    const yMin = Math.min(startScreen.y, endScreen.y)
    const yMax = Math.max(startScreen.y, endScreen.y)

    const ndcStart = new THREE.Vector2(
      xMin * 2 - 1,
      -yMax * 2 + 1
    )
    const ndcEnd = new THREE.Vector2(
      xMax * 2 - 1,
      -yMin * 2 + 1
    )

    const projScreenMatrix = new THREE.Matrix4()
    projScreenMatrix.multiplyMatrices(
      this.camera.projectionMatrix,
      this.camera.matrixWorldInverse
    )

    const nearLeftBottom = new THREE.Vector3(ndcStart.x, ndcStart.y, -1)
      .unproject(this.camera)
    const nearRightTop = new THREE.Vector3(ndcEnd.x, ndcEnd.y, -1)
      .unproject(this.camera)
    const farLeftBottom = new THREE.Vector3(ndcStart.x, ndcStart.y, 1)
      .unproject(this.camera)
    const farRightTop = new THREE.Vector3(ndcEnd.x, ndcEnd.y, 1)
      .unproject(this.camera)

    const selected: THREE.Object3D[] = []
    const _box = new THREE.Box3()
    const _camera = this.camera

    const traverseObjects = (obj: THREE.Object3D) => {
      if (obj.visible && (obj as any).isMesh) {
        _box.setFromObject(obj)
        const center = new THREE.Vector3()
        _box.getCenter(center)
        const screenPos = center.clone().project(_camera)
        
        if (
          screenPos.x >= ndcStart.x &&
          screenPos.x <= ndcEnd.x &&
          screenPos.y >= ndcStart.y &&
          screenPos.y <= ndcEnd.y
        ) {
          selected.push(obj)
        }
      }
      for (const child of obj.children) {
        traverseObjects(child)
      }
    }

    for (const obj of objects) {
      traverseObjects(obj)
    }

    return selected
  }

  setOnHover(callback: (object: THREE.Object3D | null) => void): void {
    this.onHoverCallback = callback
  }

  setOnClick(callback: (object: PickedObject | null) => void): void {
    this.onClickCallback = callback
  }

  getRaycaster(): THREE.Raycaster {
    return this.raycaster
  }

  getMousePosition(): THREE.Vector2 {
    return this.mouse.clone()
  }

  getHoveredObject(): THREE.Object3D | null {
    return this.hoveredObject
  }

  dispose(): void {
    this.domElement.removeEventListener('mousemove', this.boundOnMouseMove)
    this.domElement.removeEventListener('click', this.onClick.bind(this))
  }
}
