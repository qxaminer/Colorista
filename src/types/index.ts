// Re-export database types
export type {
  User,
  UserPreferences,
  Project,
  ColorData,
  ImageMetadata,
  ColorDatabase,
  CachedImage,
  AppSettings
} from '@/lib/database'

// Application-specific types
export interface ColorAnalysisResult {
  dominantColors: ColorData[]
  palette: string[]
  averageColor: string
  colorCount: number
  analysis: {
    brightness: number
    saturation: number
    temperature: 'warm' | 'cool' | 'neutral'
    contrast: number
  }
}

export interface CameraConfig {
  facingMode: 'user' | 'environment'
  width?: number
  height?: number
  aspectRatio?: number
}

export interface ImageProcessingOptions {
  quality: number
  maxWidth: number
  maxHeight: number
  format: 'jpeg' | 'png' | 'webp'
}

export interface ColorMatch {
  color: ColorDatabase
  similarity: number
  deltaE: number
}

export interface ProjectFilters {
  search?: string
  tags?: string[]
  dateRange?: {
    start: Date
    end: Date
  }
  isFavorite?: boolean
  isArchived?: boolean
}

export interface ExportOptions {
  format: 'json' | 'csv' | 'txt'
  includeImages: boolean
  includeMetadata: boolean
}

export interface PWAInstallEvent {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export interface TouchGesture {
  type: 'tap' | 'double-tap' | 'long-press' | 'swipe' | 'pinch'
  startPoint: { x: number; y: number }
  endPoint?: { x: number; y: number }
  duration: number
  distance?: number
}

export interface OfflineQueueItem {
  id: string
  action: 'create' | 'update' | 'delete'
  table: string
  data: any
  timestamp: Date
  retries: number
}

export interface SyncStatus {
  isOnline: boolean
  lastSyncAt?: Date
  pendingCount: number
  syncInProgress: boolean
  errors: string[]
}

