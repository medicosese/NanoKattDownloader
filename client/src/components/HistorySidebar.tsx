import React from 'react'
import type { HistoryItem } from '../../shared/schema'

interface HistorySidebarProps {
  isOpen: boolean
  history: HistoryItem[]
  onClose: () => void
  onReDownload: (item: HistoryItem) => void
  onOpenFile: (item: HistoryItem) => void
  onClearHistory: () => void
}

export function HistorySidebar({ isOpen, history, onClose, onReDownload, onOpenFile, onClearHistory }: HistorySidebarProps) {
  const handleClose = () => {
    onClose()
  }

  const handleRedownload = (item: HistoryItem) => {
    onReDownload(item)
  }

  const handleOpenFile = (item: HistoryItem) => {
    onOpenFile(item)
  }

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all download history?')) {
      onClearHistory()
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes >= 1024 * 1024 * 1024) {
      return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
    } else if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    } else if (bytes >= 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`
    }
    return `${bytes} B`
  }

  const formatDate = (date: Date): string => {
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffMinutes = Math.floor(diffMs / (1000 * 60))
    
    if (diffMinutes < 1) {
      return 'just now'
    } else if (diffMinutes < 60) {
      return `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'} ago`
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`
    } else if (diffDays === 1) {
      return '1 day ago'
    } else if (diffDays < 7) {
      return `${diffDays} days ago`
    } else {
      return date.toLocaleDateString()
    }
  }

  return (
    <div 
      className={`fixed right-0 top-0 h-full w-80 glass border-l border-border/50 transition-transform duration-300 z-40 ${isOpen ? '' : 'translate-x-full'}`}
    >
      <div className="p-6 h-full overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-foreground">Download History</h3>
          <button 
            onClick={handleClose}
            className="glass hover:bg-white/10 transition-colors duration-200 p-2 rounded-lg"
            data-testid="button-close-history"
          >
            <i className="fas fa-times text-muted-foreground"></i>
          </button>
        </div>
        
        {/* History Items */}
        {history.length > 0 ? (
          <div className="space-y-4">
            {history.map(item => (
              <div 
                key={item.id}
                className="glass-card rounded-lg p-4"
                data-testid="card-history-item"
              >
                <div className="flex items-start space-x-3">
                  <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                    <i 
                      className={`${item.type === 'audio' ? 'fas fa-music' : 'fas fa-video'} text-muted-foreground`}
                    ></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-foreground text-sm line-clamp-2" data-testid="text-history-title">
                      {item.title}
                    </h4>
                    <div className="flex items-center space-x-2 text-xs text-muted-foreground mt-1">
                      <span data-testid="text-history-quality">{item.quality}</span>
                      <span data-testid="text-history-size">{formatFileSize(item.fileSize)}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1" data-testid="text-history-date">
                      Downloaded {formatDate(item.downloadedAt)}
                    </div>
                    
                    <div className="flex space-x-2 mt-3">
                      <button 
                        onClick={() => handleOpenFile(item)}
                        className="flex-1 glass hover:bg-white/10 transition-colors duration-200 py-1 px-2 rounded text-xs"
                        data-testid="button-open-history-file"
                      >
                        <i className="fas fa-folder-open mr-1"></i>
                        Open
                      </button>
                      <button 
                        onClick={() => handleRedownload(item)}
                        className="flex-1 gradient-primary hover:opacity-90 transition-opacity duration-200 py-1 px-2 rounded text-xs text-white"
                        data-testid="button-redownload"
                      >
                        <i className="fas fa-download mr-1"></i>
                        Re-download
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-8">
            <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
              <i className="fas fa-history text-2xl text-muted-foreground"></i>
            </div>
            <h4 className="font-medium text-foreground mb-2">No downloads yet</h4>
            <p className="text-sm text-muted-foreground">Your download history will appear here</p>
          </div>
        )}
        
        {/* Clear History Button */}
        {history.length > 0 && (
          <div className="mt-6 pt-6 border-t border-border/50">
            <button 
              onClick={handleClearHistory}
              className="w-full glass hover:bg-red-500/20 transition-colors duration-200 py-2 px-4 rounded-lg border border-red-500/30 text-red-400"
              data-testid="button-clear-history"
            >
              <i className="fas fa-trash mr-2"></i>
              Clear All History
            </button>
          </div>
        )}
      </div>
    </div>
  )
}