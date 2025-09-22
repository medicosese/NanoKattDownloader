import React from 'react'
import type { DownloadItem } from '../../shared/schema'

interface DownloadProgressProps {
  downloads: DownloadItem[]
  onCancel: (id: string) => void
  onOpenFile?: (download: DownloadItem) => void
  onRetry?: (download: DownloadItem) => void
}

export function DownloadProgress({ downloads, onCancel, onOpenFile, onRetry }: DownloadProgressProps) {
  const handleCancel = (id: string) => {
    onCancel(id)
  }

  const handleOpenFile = (download: DownloadItem) => {
    if (onOpenFile) {
      onOpenFile(download)
    }
  }

  const handleRetry = (download: DownloadItem) => {
    if (onRetry) {
      onRetry(download)
    }
  }

  const formatQuality = (download: DownloadItem): string => {
    if (download.type === 'audio') {
      return `${download.quality} MP3`
    }
    return `${download.quality} ${download.format?.toUpperCase() || 'MP4'}`
  }

  const formatSize = (bytes: number): string => {
    if (bytes >= 1024 * 1024 * 1024) {
      return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
    } else if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    } else if (bytes >= 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`
    }
    return `${bytes} B`
  }

  const formatSpeed = (bytesPerSecond: number): string => {
    return `${formatSize(bytesPerSecond)}/s`
  }

  const formatETA = (seconds: number): string => {
    if (seconds < 60) {
      return `${seconds}s`
    } else if (seconds < 3600) {
      return `${Math.floor(seconds / 60)}m ${seconds % 60}s`
    }
    return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`
  }

  const getProgressBarClass = (download: DownloadItem): string => {
    if (download.status === 'completed') {
      return 'bg-gradient-to-r from-green-400 to-green-500'
    } else if (download.status === 'error') {
      return 'bg-gradient-to-r from-red-400 to-red-500'
    }
    return 'progress-bar'
  }

  if (downloads.length === 0) {
    return null
  }

  return (
    <section className="mb-12">
      <h3 className="text-2xl font-semibold mb-6">Active Downloads</h3>
      
      <div className="space-y-4">
        {downloads.map(download => (
          <div 
            key={download.id}
            className="glass-card rounded-xl p-4"
            data-testid="card-download"
          >
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                <i 
                  className={`${download.type === 'audio' ? 'fas fa-music' : 'fas fa-video'} text-2xl text-muted-foreground`}
                ></i>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-foreground truncate" data-testid="text-download-title">
                  {download.title}
                </h4>
                <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-1">
                  <span data-testid="text-download-quality">{formatQuality(download)}</span>
                  <span data-testid="text-download-size">{formatSize(download.totalSize)}</span>
                  {download.speed > 0 && (
                    <span data-testid="text-download-speed">{formatSpeed(download.speed)}</span>
                  )}
                  {download.eta && download.status === 'downloading' && (
                    <span data-testid="text-download-eta">
                      {formatETA(download.eta)} left
                    </span>
                  )}
                  {download.status === 'completed' && (
                    <span className="text-green-400" data-testid="text-download-complete">
                      Complete
                    </span>
                  )}
                  {download.status === 'error' && (
                    <span className="text-red-400" data-testid="text-download-error">
                      Error
                    </span>
                  )}
                </div>
                
                {/* Progress Bar */}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                    <span className={download.status === 'completed' ? 'text-green-400' : ''} data-testid="text-download-progress">
                      {Math.round(download.progress)}%
                    </span>
                    <span data-testid="text-download-bytes">
                      {formatSize(download.downloadedSize)} / {formatSize(download.totalSize)}
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${getProgressBarClass(download)}`}
                      style={{ width: `${Math.min(download.progress, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
              {download.status === 'downloading' && (
                <button 
                  onClick={() => handleCancel(download.id)}
                  className="glass hover:bg-red-500/20 transition-colors duration-200 p-2 rounded-lg border border-red-500/30"
                  data-testid="button-cancel-download"
                >
                  <i className="fas fa-times text-red-400"></i>
                </button>
              )}
              {download.status === 'completed' && onOpenFile && (
                <button 
                  onClick={() => handleOpenFile(download)}
                  className="glass hover:bg-green-500/20 transition-colors duration-200 p-2 rounded-lg border border-green-500/30"
                  data-testid="button-open-file"
                >
                  <i className="fas fa-folder-open text-green-400"></i>
                </button>
              )}
              {download.status === 'error' && onRetry && (
                <button 
                  onClick={() => handleRetry(download)}
                  className="glass hover:bg-yellow-500/20 transition-colors duration-200 p-2 rounded-lg border border-yellow-500/30"
                  data-testid="button-retry-download"
                >
                  <i className="fas fa-refresh text-yellow-400"></i>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}