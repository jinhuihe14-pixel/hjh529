import * as THREE from 'three'
import type { ExportConfig, WatermarkConfig, ExportSizePreset } from '@/types'
import { EXPORT_SIZE_PRESETS } from '@/types'

export class ExportManager {
  private renderer: THREE.WebGLRenderer
  private scene: THREE.Scene
  private camera: THREE.Camera

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
    this.renderer = renderer
    this.scene = scene
    this.camera = camera
  }

  exportImage(config: ExportConfig): string {
    const { width, height } = this.getExportDimensions(config)
    const originalSize = new THREE.Vector2()
    this.renderer.getSize(originalSize)
    const originalPixelRatio = this.renderer.getPixelRatio()

    this.renderer.setPixelRatio(1)
    this.renderer.setSize(width, height, false)

    const aspect = width / height
    if (this.camera instanceof THREE.PerspectiveCamera) {
      const originalAspect = this.camera.aspect
      this.camera.aspect = aspect
      this.camera.updateProjectionMatrix()
      this.renderer.render(this.scene, this.camera)
      this.camera.aspect = originalAspect
      this.camera.updateProjectionMatrix()
    } else {
      this.renderer.render(this.scene, this.camera)
    }

    let dataUrl = this.renderer.domElement.toDataURL(
      this.getMimeType(config.format),
      config.quality
    )

    if (config.watermark.enabled) {
      dataUrl = this.addWatermark(dataUrl, config.watermark, width, height)
    }

    this.renderer.setPixelRatio(originalPixelRatio)
    this.renderer.setSize(originalSize.x, originalSize.y, false)

    return dataUrl
  }

  private getExportDimensions(config: ExportConfig): { width: number; height: number } {
    if (config.width > 0 && config.height > 0) {
      return { width: config.width, height: config.height }
    }

    const size = new THREE.Vector2()
    this.renderer.getSize(size)
    return { width: size.width, height: size.height }
  }

  private getMimeType(format: string): string {
    switch (format) {
      case 'png':
        return 'image/png'
      case 'jpeg':
        return 'image/jpeg'
      case 'webp':
        return 'image/webp'
      default:
        return 'image/png'
    }
  }

  private addWatermark(
    dataUrl: string,
    watermark: WatermarkConfig,
    width: number,
    height: number
  ): string {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return dataUrl

    const img = new Image()
    img.src = dataUrl
    ctx.drawImage(img, 0, 0, width, height)

    ctx.save()
    ctx.globalAlpha = watermark.opacity
    ctx.font = `${watermark.fontSize}px Arial, sans-serif`
    ctx.fillStyle = watermark.color
    ctx.textBaseline = 'top'

    const textMetrics = ctx.measureText(watermark.text)
    const textWidth = textMetrics.width
    const textHeight = watermark.fontSize

    let x = watermark.offsetX
    let y = watermark.offsetY

    switch (watermark.position) {
      case 'topLeft':
        x = watermark.offsetX
        y = watermark.offsetY
        break
      case 'topRight':
        x = width - textWidth - watermark.offsetX
        y = watermark.offsetY
        break
      case 'bottomLeft':
        x = watermark.offsetX
        y = height - textHeight - watermark.offsetY
        break
      case 'bottomRight':
        x = width - textWidth - watermark.offsetX
        y = height - textHeight - watermark.offsetY
        break
      case 'center':
        x = (width - textWidth) / 2
        y = (height - textHeight) / 2
        break
    }

    ctx.fillText(watermark.text, x, y)
    ctx.restore()

    return canvas.toDataURL(this.getMimeType('png'), 1)
  }

  downloadImage(config: ExportConfig, filename?: string): void {
    const dataUrl = this.exportImage(config)
    const link = document.createElement('a')
    const ext = config.format === 'jpeg' ? 'jpg' : config.format
    link.download = filename || `export-${Date.now()}.${ext}`
    link.href = dataUrl
    link.click()
  }

  getSizePresets(): typeof EXPORT_SIZE_PRESETS {
    return EXPORT_SIZE_PRESETS
  }

  getSizeFromPreset(preset: ExportSizePreset): { width: number; height: number } {
    const presetConfig = EXPORT_SIZE_PRESETS[preset]
    if (presetConfig.width > 0 && presetConfig.height > 0) {
      return { width: presetConfig.width, height: presetConfig.height }
    }
    const size = new THREE.Vector2()
    this.renderer.getSize(size)
    return { width: size.width, height: size.height }
  }
}
