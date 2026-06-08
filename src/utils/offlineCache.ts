import type { DeviceData, PipelineData, WorkshopData, HistoryDataPoint, SceneLayer, AlarmRecord } from '@/types'

const DB_NAME = 'digitalTwinDB'
const DB_VERSION = 1

const STORES = {
  devices: 'devices',
  pipelines: 'pipelines',
  workshops: 'workshops',
  historyData: 'historyData',
  alarms: 'alarms',
  layers: 'layers',
  config: 'config'
}

export class OfflineCache {
  private db: IDBDatabase | null = null
  private isOpen: boolean = false
  private onStatusChange?: (online: boolean) => void

  constructor() {
    this.setupNetworkListener()
  }

  private setupNetworkListener(): void {
    window.addEventListener('online', () => {
      this.handleOnline()
    })
    
    window.addEventListener('offline', () => {
      this.handleOffline()
    })
  }

  private handleOnline(): void {
    if (this.onStatusChange) {
      this.onStatusChange(true)
    }
  }

  private handleOffline(): void {
    if (this.onStatusChange) {
      this.onStatusChange(false)
    }
  }

  async open(): Promise<boolean> {
    return new Promise((resolve, reject) => {
      if (this.isOpen && this.db) {
        resolve(true)
        return
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onerror = () => {
        console.error('Failed to open IndexedDB:', request.error)
        reject(request.error)
      }

      request.onsuccess = () => {
        this.db = request.result
        this.isOpen = true
        resolve(true)
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        this.createStores(db)
      }
    })
  }

  private createStores(db: IDBDatabase): void {
    if (!db.objectStoreNames.contains(STORES.devices)) {
      const store = db.createObjectStore(STORES.devices, { keyPath: 'id' })
      store.createIndex('workshop', 'workshop', { unique: false })
      store.createIndex('status', 'status', { unique: false })
    }

    if (!db.objectStoreNames.contains(STORES.pipelines)) {
      const store = db.createObjectStore(STORES.pipelines, { keyPath: 'id' })
      store.createIndex('type', 'type', { unique: false })
    }

    if (!db.objectStoreNames.contains(STORES.workshops)) {
      db.createObjectStore(STORES.workshops, { keyPath: 'id' })
    }

    if (!db.objectStoreNames.contains(STORES.historyData)) {
      const store = db.createObjectStore(STORES.historyData, { keyPath: 'id' })
      store.createIndex('deviceId', 'deviceId', { unique: false })
      store.createIndex('metricName', 'metricName', { unique: false })
      store.createIndex('timestamp', 'timestamp', { unique: false })
    }

    if (!db.objectStoreNames.contains(STORES.alarms)) {
      const store = db.createObjectStore(STORES.alarms, { keyPath: 'id' })
      store.createIndex('timestamp', 'timestamp', { unique: false })
      store.createIndex('level', 'level', { unique: false })
    }

    if (!db.objectStoreNames.contains(STORES.layers)) {
      db.createObjectStore(STORES.layers, { keyPath: 'id' })
    }

    if (!db.objectStoreNames.contains(STORES.config)) {
      db.createObjectStore(STORES.config, { keyPath: 'key' })
    }
  }

  async saveDevices(devices: DeviceData[]): Promise<void> {
    await this.ensureOpen()
    return this.bulkPut(STORES.devices, devices)
  }

  async getDevices(): Promise<DeviceData[]> {
    await this.ensureOpen()
    return this.getAll<DeviceData>(STORES.devices)
  }

  async saveDevice(device: DeviceData): Promise<void> {
    await this.ensureOpen()
    return this.put(STORES.devices, device)
  }

  async getDevice(id: string): Promise<DeviceData | null> {
    await this.ensureOpen()
    return this.get<DeviceData>(STORES.devices, id)
  }

  async savePipelines(pipelines: PipelineData[]): Promise<void> {
    await this.ensureOpen()
    return this.bulkPut(STORES.pipelines, pipelines)
  }

  async getPipelines(): Promise<PipelineData[]> {
    await this.ensureOpen()
    return this.getAll<PipelineData>(STORES.pipelines)
  }

  async saveWorkshops(workshops: WorkshopData[]): Promise<void> {
    await this.ensureOpen()
    return this.bulkPut(STORES.workshops, workshops)
  }

  async getWorkshops(): Promise<WorkshopData[]> {
    await this.ensureOpen()
    return this.getAll<WorkshopData>(STORES.workshops)
  }

  async saveHistoryData(deviceId: string, metricName: string, data: HistoryDataPoint[]): Promise<void> {
    await this.ensureOpen()
    
    const records = data.map(d => ({
      id: `${deviceId}-${metricName}-${d.timestamp}`,
      deviceId,
      metricName,
      ...d
    }))
    
    return this.bulkPut(STORES.historyData, records)
  }

  async getHistoryData(deviceId: string, metricName: string, startTime?: number, endTime?: number): Promise<HistoryDataPoint[]> {
    await this.ensureOpen()
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not open'))
        return
      }

      const transaction = this.db.transaction(STORES.historyData, 'readonly')
      const store = transaction.objectStore(STORES.historyData)
      const deviceIndex = store.index('deviceId')
      const request = deviceIndex.getAll(deviceId)

      request.onsuccess = () => {
        let results = request.result as any[]
        
        results = results.filter(r => r.metricName === metricName)
        
        if (startTime) {
          results = results.filter(r => r.timestamp >= startTime)
        }
        if (endTime) {
          results = results.filter(r => r.timestamp <= endTime)
        }

        results.sort((a, b) => a.timestamp - b.timestamp)

        resolve(results.map(r => ({
          timestamp: r.timestamp,
          value: r.value
        })))
      }

      request.onerror = () => reject(request.error)
    })
  }

  async saveAlarms(alarms: AlarmRecord[]): Promise<void> {
    await this.ensureOpen()
    return this.bulkPut(STORES.alarms, alarms)
  }

  async getAlarms(limit: number = 100): Promise<AlarmRecord[]> {
    await this.ensureOpen()
    
    const allAlarms = await this.getAll<AlarmRecord>(STORES.alarms)
    allAlarms.sort((a, b) => b.timestamp - a.timestamp)
    return allAlarms.slice(0, limit)
  }

  async saveConfig(key: string, value: any): Promise<void> {
    await this.ensureOpen()
    return this.put(STORES.config, { key, value })
  }

  async getConfig(key: string): Promise<any | null> {
    await this.ensureOpen()
    const result = await this.get<{ key: string; value: any }>(STORES.config, key)
    return result ? result.value : null
  }

  async saveLayers(layers: SceneLayer[]): Promise<void> {
    await this.ensureOpen()
    return this.bulkPut(STORES.layers, layers)
  }

  async getLayers(): Promise<SceneLayer[]> {
    await this.ensureOpen()
    return this.getAll<SceneLayer>(STORES.layers)
  }

  async clearHistoryData(): Promise<void> {
    await this.ensureOpen()
    return this.clearStore(STORES.historyData)
  }

  async clearAll(): Promise<void> {
    await this.ensureOpen()
    
    const stores = Object.values(STORES)
    for (const store of stores) {
      await this.clearStore(store)
    }
  }

  private async ensureOpen(): Promise<void> {
    if (!this.isOpen || !this.db) {
      await this.open()
    }
  }

  private put(storeName: string, data: any): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not open'))
        return
      }

      const transaction = this.db.transaction(storeName, 'readwrite')
      const store = transaction.objectStore(storeName)
      const request = store.put(data)

      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  private get<T>(storeName: string, key: string): Promise<T | null> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not open'))
        return
      }

      const transaction = this.db.transaction(storeName, 'readonly')
      const store = transaction.objectStore(storeName)
      const request = store.get(key)

      request.onsuccess = () => resolve(request.result as T || null)
      request.onerror = () => reject(request.error)
    })
  }

  private getAll<T>(storeName: string): Promise<T[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not open'))
        return
      }

      const transaction = this.db.transaction(storeName, 'readonly')
      const store = transaction.objectStore(storeName)
      const request = store.getAll()

      request.onsuccess = () => resolve(request.result as T[])
      request.onerror = () => reject(request.error)
    })
  }

  private bulkPut(storeName: string, items: any[]): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not open'))
        return
      }

      const transaction = this.db.transaction(storeName, 'readwrite')
      const store = transaction.objectStore(storeName)

      for (const item of items) {
        store.put(item)
      }

      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error)
    })
  }

  private clearStore(storeName: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not open'))
        return
      }

      const transaction = this.db.transaction(storeName, 'readwrite')
      const store = transaction.objectStore(storeName)
      const request = store.clear()

      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  getStorageInfo(): Promise<{ usage: number; quota: number }> {
    return new Promise((resolve) => {
      if ('storage' in navigator && 'estimate' in navigator.storage) {
        navigator.storage.estimate().then(estimate => {
          resolve({
            usage: estimate.usage || 0,
            quota: estimate.quota || 0
          })
        })
      } else {
        resolve({ usage: 0, quota: 0 })
      }
    })
  }

  isOnline(): boolean {
    return navigator.onLine
  }

  setOnStatusChange(callback: (online: boolean) => void): void {
    this.onStatusChange = callback
  }

  close(): void {
    if (this.db) {
      this.db.close()
      this.db = null
      this.isOpen = false
    }
  }

  deleteDatabase(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.close()
      
      const request = indexedDB.deleteDatabase(DB_NAME)
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }
}

export const offlineCache = new OfflineCache()
