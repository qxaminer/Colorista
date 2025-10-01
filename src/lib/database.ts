import Dexie, { Table } from 'dexie'

// Database Models
export interface User {
  id?: number
  name: string
  email: string
  avatar?: string
  preferences: UserPreferences
  createdAt: Date
  updatedAt: Date
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system'
  defaultColorFormat: 'hex' | 'rgb' | 'hsl'
  autoSave: boolean
  compressionQuality: number
}

export interface Project {
  id?: number
  name: string
  description?: string
  thumbnail?: string
  colorPalette: ColorData[]
  imageData?: string
  imageMetadata?: ImageMetadata
  tags: string[]
  isFavorite: boolean
  isArchived: boolean
  createdAt: Date
  updatedAt: Date
  userId?: number
}

export interface ColorData {
  id?: number
  hex: string
  rgb: { r: number; g: number; b: number }
  hsl: { h: number; s: number; l: number }
  name?: string
  position?: { x: number; y: number } // Position in image
  prominence: number // How prominent this color is in the image
  projectId?: number
}

export interface ImageMetadata {
  filename: string
  originalSize: number
  compressedSize: number
  dimensions: { width: number; height: number }
  format: string
  uploadDate: Date
}

export interface ColorDatabase {
  id?: number
  name: string
  hex: string
  rgb: { r: number; g: number; b: number }
  hsl: { h: number; s: number; l: number }
  category: string
  brand?: string
  description?: string
  isCustom: boolean
  usage: number // How often this color is used
  createdAt: Date
}

export interface CachedImage {
  id?: number
  url: string
  blob: Blob
  size: number
  mimeType: string
  cachedAt: Date
  lastAccessed: Date
  expiresAt: Date
}

export interface AppSettings {
  id?: number
  key: string
  value: any
  updatedAt: Date
}

// Database Class
export class ColoristaDB extends Dexie {
  users!: Table<User>
  projects!: Table<Project>
  colors!: Table<ColorData>
  colorDatabase!: Table<ColorDatabase>
  cachedImages!: Table<CachedImage>
  settings!: Table<AppSettings>

  constructor() {
    super('ColoristaDB')
    
    this.version(1).stores({
      users: '++id, email, &name',
      projects: '++id, name, userId, isFavorite, isArchived, createdAt',
      colors: '++id, projectId, hex, prominence',
      colorDatabase: '++id, name, hex, category, brand, usage',
      cachedImages: '++id, &url, size, cachedAt, expiresAt',
      settings: '++id, &key, updatedAt'
    })

    // Hooks and middleware
    this.projects.hook('creating', (primaryKey, obj, trans) => {
      obj.createdAt = new Date()
      obj.updatedAt = new Date()
    })

    this.projects.hook('updating', (modifications, primaryKey, obj, trans) => {
      modifications.updatedAt = new Date()
    })

    this.colors.hook('creating', (primaryKey, obj, trans) => {
      if (!obj.prominence) obj.prominence = 0
    })

    this.colorDatabase.hook('updating', (modifications, primaryKey, obj, trans) => {
      if (modifications.usage !== undefined) {
        modifications.usage = (obj.usage || 0) + 1
      }
    })

    // Clean up expired cached images on open
    this.open().then(() => {
      this.cleanupExpiredImages()
    })
  }

  // Helper Methods
  async getUserPreferences(): Promise<UserPreferences> {
    const user = await this.users.orderBy('id').first()
    if (user) {
      return user.preferences
    }

    // Default preferences
    return {
      theme: 'system',
      defaultColorFormat: 'hex',
      autoSave: true,
      compressionQuality: 0.8
    }
  }

  async updateUserPreferences(preferences: Partial<UserPreferences>): Promise<void> {
    const user = await this.users.orderBy('id').first()
    if (user) {
      await this.users.update(user.id!, {
        preferences: { ...user.preferences, ...preferences },
        updatedAt: new Date()
      })
    }
  }

  async createProject(projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
    return await this.projects.add({
      ...projectData,
      createdAt: new Date(),
      updatedAt: new Date()
    })
  }

  async getRecentProjects(limit: number = 10): Promise<Project[]> {
    return await this.projects
      .where('isArchived')
      .equals(0)
      .orderBy('updatedAt')
      .reverse()
      .limit(limit)
      .toArray()
  }

  async getFavoriteProjects(): Promise<Project[]> {
    return await this.projects
      .where('[isFavorite+isArchived]')
      .equals([1, 0])
      .orderBy('updatedAt')
      .reverse()
      .toArray()
  }

  async addColorToDatabase(colorData: Omit<ColorDatabase, 'id' | 'createdAt'>): Promise<number> {
    // Check if color already exists
    const existing = await this.colorDatabase.where('hex').equals(colorData.hex).first()
    if (existing) {
      // Increment usage
      await this.colorDatabase.update(existing.id!, { usage: existing.usage + 1 })
      return existing.id!
    }

    return await this.colorDatabase.add({
      ...colorData,
      usage: 1,
      createdAt: new Date()
    })
  }

  async searchColors(query: string): Promise<ColorDatabase[]> {
    return await this.colorDatabase
      .where('name')
      .startsWithIgnoreCase(query)
      .or('category')
      .startsWithIgnoreCase(query)
      .or('brand')
      .startsWithIgnoreCase(query)
      .limit(20)
      .toArray()
  }

  async cacheImage(url: string, blob: Blob): Promise<void> {
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 30) // 30 days

    await this.cachedImages.put({
      url,
      blob,
      size: blob.size,
      mimeType: blob.type,
      cachedAt: new Date(),
      lastAccessed: new Date(),
      expiresAt
    })
  }

  async getCachedImage(url: string): Promise<CachedImage | undefined> {
    const cached = await this.cachedImages.where('url').equals(url).first()
    if (cached) {
      // Update last accessed
      await this.cachedImages.update(cached.id!, { lastAccessed: new Date() })
      return cached
    }
    return undefined
  }

  async cleanupExpiredImages(): Promise<void> {
    const now = new Date()
    await this.cachedImages.where('expiresAt').below(now).delete()
  }

  async getSetting(key: string, defaultValue: any = null): Promise<any> {
    const setting = await this.settings.where('key').equals(key).first()
    return setting ? setting.value : defaultValue
  }

  async setSetting(key: string, value: any): Promise<void> {
    await this.settings.put({
      key,
      value,
      updatedAt: new Date()
    })
  }

  // Bulk operations
  async exportData(): Promise<string> {
    const data = {
      projects: await this.projects.toArray(),
      colors: await this.colors.toArray(),
      colorDatabase: await this.colorDatabase.toArray(),
      settings: await this.settings.toArray(),
      exportedAt: new Date().toISOString()
    }
    return JSON.stringify(data, null, 2)
  }

  async importData(jsonData: string): Promise<void> {
    try {
      const data = JSON.parse(jsonData)
      
      await this.transaction('rw', [this.projects, this.colors, this.colorDatabase, this.settings], async () => {
        if (data.projects) await this.projects.bulkAdd(data.projects)
        if (data.colors) await this.colors.bulkAdd(data.colors)
        if (data.colorDatabase) await this.colorDatabase.bulkAdd(data.colorDatabase)
        if (data.settings) await this.settings.bulkAdd(data.settings)
      })
    } catch (error) {
      throw new Error('Failed to import data: Invalid format')
    }
  }

  async getStorageUsage(): Promise<{ used: number; quota: number }> {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      const estimate = await navigator.storage.estimate()
      return {
        used: estimate.usage || 0,
        quota: estimate.quota || 0
      }
    }
    return { used: 0, quota: 0 }
  }

  async clearAllData(): Promise<void> {
    await this.transaction('rw', [this.projects, this.colors, this.colorDatabase, this.cachedImages, this.settings], async () => {
      await this.projects.clear()
      await this.colors.clear()
      await this.colorDatabase.clear()
      await this.cachedImages.clear()
      await this.settings.clear()
    })
  }
}

// Export singleton instance
export const db = new ColoristaDB()

