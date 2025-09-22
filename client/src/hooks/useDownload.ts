import { useState, useEffect, useRef, useCallback } from 'react'
import type { Video, VideoQuality, DownloadItem, HistoryItem } from '../../shared/schema'

interface DownloadRequest {
  video: Video
  type: 'video' | 'audio'
  quality: VideoQuality
}

export function useDownload() {
  const [activeDownloads, setActiveDownloads] = useState<DownloadItem[]>([])
  const [downloadHistory, setDownloadHistory] = useState<HistoryItem[]>([])
  const eventSourceRef = useRef<EventSource | null>(null)

  const startDownload = useCallback(async (request: DownloadRequest) => {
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

      setActiveDownloads(prev => [...prev, downloadItem])

      // Set up SSE connection for this download
      setupSSEConnection(downloadId)

    } catch (error) {
      console.error('Failed to start download:', error)
      throw error
    }
  }, [])

  const setupSSEConnection = useCallback((downloadId: string) => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
    }

    eventSourceRef.current = new EventSource(`/api/download/progress/${downloadId}`)

    eventSourceRef.current.onmessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data)
        updateDownloadProgress(downloadId, data)
      } catch (error) {
        console.error('Failed to parse SSE data:', error)
      }
    }

    eventSourceRef.current.onerror = (error: Event) => {
      console.error('SSE connection error:', error)
      eventSourceRef.current?.close()
    }
  }, [])

  const updateDownloadProgress = useCallback((downloadId: string, data: any) => {
    setActiveDownloads(prev => {
      const downloadIndex = prev.findIndex(d => d.id === downloadId)
      if (downloadIndex === -1) return prev

      const newDownloads = [...prev]
      const download = newDownloads[downloadIndex]
      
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
        
        setDownloadHistory(prev => [historyItem, ...prev])
        
        // Remove from active downloads after a delay
        setTimeout(() => {
          setActiveDownloads(current => 
            current.filter(d => d.id !== downloadId)
          )
        }, 3000)
        
      } else if (data.status === 'error') {
        download.status = 'error'
      }

      return newDownloads
    })
  }, [])

  const cancelDownload = useCallback(async (downloadId: string) => {
    try {
      await fetch(`/api/download/cancel/${downloadId}`, { method: 'POST' })
      
      setActiveDownloads(prev => prev.filter(d => d.id !== downloadId))
    } catch (error) {
      console.error('Failed to cancel download:', error)
    }
  }, [])

  const clearHistory = useCallback(() => {
    setDownloadHistory([])
    // Also clear from server
    fetch('/api/download/history', { method: 'DELETE' }).catch(console.error)
  }, [])

  // Load initial history
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const response = await fetch('/api/download/history')
        if (response.ok) {
          const data = await response.json()
          setDownloadHistory(data.history || [])
        }
      } catch (error) {
        console.error('Failed to load history:', error)
      }
    }

    loadHistory()
  }, [])

  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
      }
    }
  }, [])

  return {
    activeDownloads,
    downloadHistory,
    startDownload,
    cancelDownload,
    clearHistory
  }
}