export interface Video {
  id: string
  title: string
  channel: string
  url: string
  thumbnail: string
  duration: string
  views: string | number
}

export interface VideoQuality {
  format_id: string
  ext: string
  resolution: string | null
  filesize: number | null
}

export interface DownloadItem {
  id: string
  title: string
  channel: string
  type: 'video' | 'audio'
  quality: string
  format?: string
  url: string
  thumbnail: string
  progress: number
  downloadedSize: number
  totalSize: number
  speed: number
  eta: number | null
  status: 'downloading' | 'completed' | 'error' | 'cancelled'
  startedAt: Date
}

export interface HistoryItem {
  id: string
  videoId: string
  title: string
  channel: string
  type: 'video' | 'audio'
  quality: string
  format: string
  fileSize: number
  filePath: string
  thumbnail: string
  url: string
  duration: string
  views: string
  downloadedAt: Date
}
