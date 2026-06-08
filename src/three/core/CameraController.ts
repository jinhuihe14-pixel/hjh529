import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export class CameraController {
  private controls: OrbitControls
  private camera: THREE.PerspectiveCamera
  private domElement: HTMLElement
  private isAnimating: boolean = false
  private animationStartTime: number = 0
  private animationDuration: number = 0
  private startPosition: THREE.Vector3 = new THREE.Vector3()
  private startTarget: THREE.Vector3 = new THREE.Vector3()
  private endPosition: THREE.Vector3 = new THREE.Vector3()
  private endTarget: THREE.Vector3 = new THREE.Vector3()
  private onAnimationComplete?: () => void

  constructor(camera: THREE.PerspectiveCamera, domElement: HTMLElement) {
    this.camera = camera
    this.domElement = domElement
    this.controls = new OrbitControls(camera, domElement)
    this.setupControls()
  }

  private setupControls(): void {
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.05
    this.controls.screenSpacePanning = false
    this.controls.minDistance = 5
    this.controls.maxDistance = 500
    this.controls.maxPolarAngle = Math.PI / 2.1
    this.controls.minPolarAngle = 0.1
    this.controls.zoomSpeed = 1.0
    this.controls.rotateSpeed = 0.5
    this.controls.panSpeed = 0.8
    this.controls.target.set(0, 10, 0)
  }

  update(): void {
    if (this.isAnimating) {
      this.updateAnimation()
    }
    this.controls.update()
  }

  private updateAnimation(): void {
    const elapsed = (Date.now() - this.animationStartTime) / 1000
    const progress = Math.min(elapsed / this.animationDuration, 1)
    const eased = this.easeInOutCubic(progress)

    this.camera.position.lerpVectors(this.startPosition, this.endPosition, eased)
    this.controls.target.lerpVectors(this.startTarget, this.endTarget, eased)

    if (progress >= 1) {
      this.isAnimating = false
      if (this.onAnimationComplete) {
        this.onAnimationComplete()
      }
    }
  }

  private easeInOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  }

  flyTo(
    position: { x: number; y: number; z: number },
    target: { x: number; y: number; z: number },
    duration: number = 2.0,
    onComplete?: () => void
  ): void {
    this.startPosition.copy(this.camera.position)
    this.startTarget.copy(this.controls.target)
    this.endPosition.set(position.x, position.y, position.z)
    this.endTarget.set(target.x, target.y, target.z)
    this.animationStartTime = Date.now()
    this.animationDuration = duration
    this.isAnimating = true
    this.onAnimationComplete = onComplete
  }

  setPosition(x: number, y: number, z: number): void {
    this.camera.position.set(x, y, z)
  }

  setTarget(x: number, y: number, z: number): void {
    this.controls.target.set(x, y, z)
  }

  getPosition(): THREE.Vector3 {
    return this.camera.position.clone()
  }

  getTarget(): THREE.Vector3 {
    return this.controls.target.clone()
  }

  setEnabled(enabled: boolean): void {
    this.controls.enabled = enabled
  }

  setZoomSpeed(speed: number): void {
    this.controls.zoomSpeed = speed
  }

  setRotateSpeed(speed: number): void {
    this.controls.rotateSpeed = speed
  }

  setMinDistance(distance: number): void {
    this.controls.minDistance = distance
  }

  setMaxDistance(distance: number): void {
    this.controls.maxDistance = distance
  }

  reset(): void {
    this.camera.position.set(150, 120, 150)
    this.controls.target.set(0, 10, 0)
  }

  getControls(): OrbitControls {
    return this.controls
  }

  getCamera(): THREE.PerspectiveCamera {
    return this.camera
  }

  dispose(): void {
    this.controls.dispose()
  }
}
