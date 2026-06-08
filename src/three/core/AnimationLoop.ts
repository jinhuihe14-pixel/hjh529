export class AnimationLoop {
  private rafId: number = 0
  private callbacks: Array<(delta: number, elapsed: number) => void> = []
  private lastTime: number = 0
  private startTime: number = 0
  private running: boolean = false
  private elapsed: number = 0
  private delta: number = 0
  private fpsFrames: number = 0
  private fpsLastTime: number = 0
  private fps: number = 60
  private fpsCallback?: (fps: number) => void

  constructor() {
    this.lastTime = performance.now()
    this.startTime = this.lastTime
    this.fpsLastTime = this.lastTime
  }

  start(): void {
    if (this.running) return
    this.running = true
    this.lastTime = performance.now()
    this.fpsLastTime = this.lastTime
    this.animate()
  }

  stop(): void {
    this.running = false
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = 0
    }
  }

  private animate(): void {
    if (!this.running) return

    const currentTime = performance.now()
    this.delta = (currentTime - this.lastTime) / 1000
    this.elapsed = (currentTime - this.startTime) / 1000
    this.lastTime = currentTime

    this.fpsFrames++
    if (currentTime - this.fpsLastTime >= 1000) {
      this.fps = this.fpsFrames
      this.fpsFrames = 0
      this.fpsLastTime = currentTime
      if (this.fpsCallback) {
        this.fpsCallback(this.fps)
      }
    }

    for (const callback of this.callbacks) {
      try {
        callback(this.delta, this.elapsed)
      } catch (e) {
        console.error('Animation callback error:', e)
      }
    }

    this.rafId = requestAnimationFrame(() => this.animate())
  }

  addCallback(callback: (delta: number, elapsed: number) => void): void {
    if (!this.callbacks.includes(callback)) {
      this.callbacks.push(callback)
    }
  }

  removeCallback(callback: (delta: number, elapsed: number) => void): void {
    const index = this.callbacks.indexOf(callback)
    if (index > -1) {
      this.callbacks.splice(index, 1)
    }
  }

  getDelta(): number {
    return this.delta
  }

  getElapsed(): number {
    return this.elapsed
  }

  getFps(): number {
    return this.fps
  }

  setFpsCallback(callback: (fps: number) => void): void {
    this.fpsCallback = callback
  }

  isRunning(): boolean {
    return this.running
  }

  dispose(): void {
    this.stop()
    this.callbacks = []
  }
}
