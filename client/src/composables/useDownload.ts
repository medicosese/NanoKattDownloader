import { ref, onMounted, onUnmounted, readonly } from 'vue'
import type { Video, VideoQuality, DownloadItem, HistoryItem } from '../types'

interface DownloadRequest {
  video: Video
  type: 'video' | 'audio'
  quality: VideoQuality
}

export function useDownload() {
  const activeDownloads = ref<DownloadItem[]>([])
  const downloadHistory = ref<HistoryItem[]>([])
  const eventSource = ref<EventSource | null>(null)

  const startDownload = async (request: DownloadRequest) => {
    try {
      const response = await fetch('/api/download/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: request.video.url,
          type: request.type,
          quality: request.quality.format_id,
          title: request.video.title,
          channel: request.video.channel
        })
      })

      if (!response.ok) {
        throw new Error(`Download failed: ${response.statusText}`)
      }

      const data = await response.json()
      const downloadId = data.downloadId

      // Add to active downloads
      const downloadItem: DownloadItem = {
        id: downloadId,
        title: request.video.title,
        channel: request.video.channel,
        type: request.type,
        quality: request.quality.resolution || request.quality.format_id,
        format: request.quality.ext,
        url: request.video.url,
        thumbnail: request.video.thumbnail,
        progress: 0,
        downloadedSize: 0,
        totalSize: request.quality.filesize || 0,
        speed: 0,
        eta: null,
        status: 'downloading',
        startedAt: new Date()
      }

      activeDownloads.value.push(downloadItem)

      // Set up SSE connection for this download
      setupSSEConnection(downloadId)

    } catch (error) {
      console.error('Failed to start download:', error)
      throw error
    }
  }

  const setupSSEConnection = (downloadId: string) => {
    if (eventSource.value) {
      eventSource.value.close()
    }

    eventSource.value = new EventSource(`/api/download/progress/${downloadId}`)

    eventSource.value.onmessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data)
        updateDownloadProgress(downloadId, data)
      } catch (error) {
        console.error('Failed to parse SSE data:', error)
      }
    }

    eventSource.value.onerror = (error: Event) => {
      console.error('SSE connection error:', error)
      eventSource.value?.close()
    }
  }

  const updateDownloadProgress = (downloadId: string, data: any) => {
    const downloadIndex = activeDownloads.value.findIndex(d => d.id === downloadId)
    if (downloadIndex === -1) return

    const download = activeDownloads.value[downloadIndex]
    
    // Update download progress
    download.progress = data.progress || 0
    download.downloadedSize = data.downloaded_bytes || 0
    download.totalSize = data.total_bytes || download.totalSize
    download.speed = data.speed || 0
    download.eta = data.eta || null

    if (data.status === 'completed') {
      download.status = 'completed'
      download.progress = 100
      
      // Move to history
      const historyItem: HistoryItem = {
        id: downloadId,
        videoId: download.url,
        title: download.title,
        channel: download.channel,
        type: download.type,
        quality: download.quality,
        format: download.format || '',
        fileSize: download.totalSize,
        filePath: data.filepath || '',
        thumbnail: download.thumbnail,
        url: download.url,
        duration: '',
        views: '',
        downloadedAt: new Date()
      }
      
      downloadHistory.value.unshift(historyItem)
      
      // Remove from active downloads after a delay
      setTimeout(() => {
        const index = activeDownloads.value.findIndex((d: DownloadItem) => d.id === downloadId)
        if (index !== -1) {
          activeDownloads.value.splice(index, 1)
        }
      }, 3000)
      
    } else if (data.status === 'error') {
      download.status = 'error'
    }
  }

  const cancelDownload = async (downloadId: string) => {
    try {
      await fetch(`/api/download/cancel/${downloadId}`, { method: 'POST' })
      
      const index = activeDownloads.value.findIndex((d: DownloadItem) => d.id === downloadId)
      if (index !== -1) {
        activeDownloads.value.splice(index, 1)
      }
    } catch (error) {
      console.error('Failed to cancel download:', error)
    }
  }

  const clearHistory = () => {
    downloadHistory.value = []
    // Also clear from server
    fetch('/api/download/history', { method: 'DELETE' }).catch(console.error)
  }

  // Load initial history
  const loadHistory = async () => {
    try {
      const response = await fetch('/api/download/history')
      if (response.ok) {
        const data = await response.json()
        downloadHistory.value = data.history || []
      }
    } catch (error) {
      console.error('Failed to load history:', error)
    }
  }

  onMounted(() => {
    loadHistory()
  })

  onUnmounted(() => {
    if (eventSource.value) {
      eventSource.value.close()
    }
  })

  return {
    activeDownloads: readonly(activeDownloads),
    downloadHistory: readonly(downloadHistory),
    startDownload,
    cancelDownload,
    clearHistory
  }
}
