import * as THREE from 'three'
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js'

export class FirstPersonController {
  private controls: PointerLockControls
  private camera: THREE.PerspectiveCamera
  private scene: THREE.Scene
  private domElement: HTMLElement
  private enabled: boolean = false
  private velocity: THREE.Vector3 = new THREE.Vector3()
  private direction: THREE.Vector3 = new THREE.Vector3()
  private moveForward: boolean = false
  private moveBackward: boolean = false
  private moveLeft: boolean = false
  private moveRight: boolean = false
  private canJump: boolean = false
  private gravity: number = 200
  private jumpVelocity: number = 60
  private moveSpeed: number = 80
  private playerHeight: number = 5
  private onGround: boolean = true
  private keys: { [key: string]: boolean } = {}
  private boundKeyDown: (event: KeyboardEvent) => void
  private boundKeyUp: (event: KeyboardEvent) => void
  private onLockChangeCallback?: (locked: boolean) => void

  constructor(camera: THREE.PerspectiveCamera, scene: THREE.Scene, domElement: HTMLElement) {
    this.camera = camera
    this.scene = scene
    this.domElement = domElement
    this.controls = new PointerLockControls(camera, domElement)
    this.boundKeyDown = this.onKeyDown.bind(this)
    this.boundKeyUp = this.onKeyUp.bind(this)
    this.setupEventListeners()
  }

  private setupEventListeners(): void {
    this.controls.addEventListener('lock', () => {
      this.enabled = true
      document.addEventListener('keydown', this.boundKeyDown)
      document.addEventListener('keyup', this.boundKeyUp)
      if (this.onLockChangeCallback) {
        this.onLockChangeCallback(true)
      }
    })

    this.controls.addEventListener('unlock', () => {
      this.enabled = false
      document.removeEventListener('keydown', this.boundKeyDown)
      document.removeEventListener('keyup', this.boundKeyUp)
      this.moveForward = false
      this.moveBackward = false
      this.moveLeft = false
      this.moveRight = false
      this.velocity.set(0, 0, 0)
      if (this.onLockChangeCallback) {
        this.onLockChangeCallback(false)
      }
    })
  }

  private onKeyDown(event: KeyboardEvent): void {
    this.keys[event.code] = true

    switch (event.code) {
      case 'KeyW':
      case 'ArrowUp':
        this.moveForward = true
        break
      case 'KeyA':
      case 'ArrowLeft':
        this.moveLeft = true
        break
      case 'KeyS':
      case 'ArrowDown':
        this.moveBackward = true
        break
      case 'KeyD':
      case 'ArrowRight':
        this.moveRight = true
        break
      case 'Space':
        if (this.canJump && this.onGround) {
          this.velocity.y = this.jumpVelocity
          this.onGround = false
        }
        break
      case 'ShiftLeft':
      case 'ShiftRight':
        this.moveSpeed = 150
        break
    }
  }

  private onKeyUp(event: KeyboardEvent): void {
    this.keys[event.code] = false

    switch (event.code) {
      case 'KeyW':
      case 'ArrowUp':
        this.moveForward = false
        break
      case 'KeyA':
      case 'ArrowLeft':
        this.moveLeft = false
        break
      case 'KeyS':
      case 'ArrowDown':
        this.moveBackward = false
        break
      case 'KeyD':
      case 'ArrowRight':
        this.moveRight = false
        break
      case 'ShiftLeft':
      case 'ShiftRight':
        this.moveSpeed = 80
        break
    }
  }

  update(delta: number): void {
    if (!this.enabled) return

    const damping = 10.0
    const speed = this.moveSpeed

    this.velocity.x -= this.velocity.x * damping * delta
    this.velocity.z -= this.velocity.z * damping * delta
    this.velocity.y -= this.gravity * delta

    this.direction.z = Number(this.moveForward) - Number(this.moveBackward)
    this.direction.x = Number(this.moveRight) - Number(this.moveLeft)
    this.direction.normalize()

    if (this.moveForward || this.moveBackward) {
      this.velocity.z -= this.direction.z * speed * 10 * delta
    }
    if (this.moveLeft || this.moveRight) {
      this.velocity.x -= this.direction.x * speed * 10 * delta
    }

    this.controls.moveRight(-this.velocity.x * delta)
    this.controls.moveForward(-this.velocity.z * delta)
    this.camera.position.y += this.velocity.y * delta

    const groundLevel = this.playerHeight
    if (this.camera.position.y < groundLevel) {
      this.velocity.y = 0
      this.camera.position.y = groundLevel
      this.onGround = true
    }

    this.camera.position.x = Math.max(-200, Math.min(200, this.camera.position.x))
    this.camera.position.z = Math.max(-200, Math.min(200, this.camera.position.z))
  }

  lock(): void {
    this.controls.lock()
  }

  unlock(): void {
    this.controls.unlock()
  }

  isLocked(): boolean {
    return this.controls.isLocked
  }

  setPosition(x: number, y: number, z: number): void {
    this.camera.position.set(x, y + this.playerHeight, z)
  }

  setMoveSpeed(speed: number): void {
    this.moveSpeed = speed
  }

  setJumpEnabled(enabled: boolean): void {
    this.canJump = enabled
  }

  setGravity(gravity: number): void {
    this.gravity = gravity
  }

  setPlayerHeight(height: number): void {
    this.playerHeight = height
  }

  setOnLockChange(callback: (locked: boolean) => void): void {
    this.onLockChangeCallback = callback
  }

  getControls(): PointerLockControls {
    return this.controls
  }

  dispose(): void {
    this.controls.dispose()
    document.removeEventListener('keydown', this.boundKeyDown)
    document.removeEventListener('keyup', this.boundKeyUp)
  }
}
