import React, { useState, useEffect } from 'react'
import type { Video, VideoQuality } from '../../shared/schema'

interface DownloadModalProps {
  video: Video
  qualities: VideoQuality[]
  onClose: () => void
  onStartDownload: (type: 'video' | 'audio', quality: VideoQuality) => void
}

export function DownloadModal({ video, qualities, onClose, onStartDownload }: DownloadModalProps) {
  const [selectedVideoQuality, setSelectedVideoQuality] = useState<string>('')
  const [selectedAudioQuality, setSelectedAudioQuality] = useState<string>('')
  const [isDownloading, setIsDownloading] = useState(false)

  const videoQualities = qualities.filter(q => 
    q.ext !== 'mp3' && q.ext !== 'm4a' && q.ext !== 'webm' &&
    (q.resolution || q.format_id.includes('video'))
  )

  const audioQualities = [
    // Generate common audio quality options
    { format_id: 'bestaudio', ext: 'mp3', resolution: '320kbps', filesize: null },
    { format_id: 'bestaudio[abr<=256]', ext: 'mp3', resolution: '256kbps', filesize: null },
    { format_id: 'bestaudio[abr<=192]', ext: 'mp3', resolution: '192kbps', filesize: null },
    { format_id: 'bestaudio[abr<=128]', ext: 'mp3', resolution: '128kbps', filesize: null },
    // Also include any actual audio formats from yt-dlp
    ...qualities.filter(q => 
      q.ext === 'mp3' || q.ext === 'm4a' || q.ext === 'webm'
    )
  ]

  const handleClose = () => {
    if (!isDownloading) {
      onClose()
    }
  }

  const startVideoDownload = () => {
    if (!selectedVideoQuality || isDownloading) return
    
    const quality = videoQualities.find(q => q.format_id === selectedVideoQuality)
    if (quality) {
      setIsDownloading(true)
      onStartDownload('video', quality)
    }
  }

  const startAudioDownload = () => {
    if (!selectedAudioQuality || isDownloading) return
    
    const quality = audioQualities.find(q => q.format_id === selectedAudioQuality)
    if (quality) {
      setIsDownloading(true)
      onStartDownload('audio', quality)
    }
  }

  const formatVideoQuality = (quality: VideoQuality): string => {
    let result = quality.resolution || quality.format_id
    
    if (quality.ext) {
      result += ` ${quality.ext.toUpperCase()}`
    }
    
    if (quality.filesize) {
      result += ` (${formatFileSize(quality.filesize)})`
    } else {
      result += ' (~)'
    }
    
    return result
  }

  const formatAudioQuality = (quality: VideoQuality): string => {
    let result = quality.resolution || 'Audio'
    
    if (quality.ext) {
      result += ` ${quality.ext.toUpperCase()}`
    }
    
    if (quality.filesize) {
      result += ` (${formatFileSize(quality.filesize)})`
    } else {
      result += ' (~)'
    }
    
    return result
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

  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && !isDownloading) {
      handleClose()
    }
  }

  useEffect(() => {
    document.addEventListener('keydown', handleKeydown)
    
    // Pre-select best qualities
    if (videoQualities.length > 0) {
      setSelectedVideoQuality(videoQualities[0].format_id)
    }
    if (audioQualities.length > 0) {
      setSelectedAudioQuality(audioQualities[0].format_id)
    }
    
    return () => {
      document.removeEventListener('keydown', handleKeydown)
    }
  }, [videoQualities, audioQualities])

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="glass-card rounded-2xl w-full max-w-md animate-scale-in">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-border/50">
          <h3 className="text-xl font-semibold text-foreground">Download Options</h3>
          <button 
            onClick={handleClose}
            className="glass hover:bg-red-500/20 transition-colors duration-200 p-2 rounded-lg border border-red-500/30"
            data-testid="button-close-download-modal"
          >
            <i className="fas fa-times text-red-400"></i>
          </button>
        </div>
        
        {/* Download Options */}
        <div className="p-6 space-y-6">
          {/* Video Download */}
          <div className="space-y-3">
            <h4 className="font-semibold text-foreground flex items-center">
              <i className="fas fa-video mr-2 text-primary"></i>
              Video Download
            </h4>
            <select 
              value={selectedVideoQuality}
              onChange={(e) => setSelectedVideoQuality(e.target.value)}
              className="w-full glass border border-border rounded-lg px-3 py-2 bg-background text-foreground focus:ring-2 focus:ring-primary outline-none"
              data-testid="select-video-quality"
            >
              <option value="">Select Video Quality</option>
              {videoQualities.map(quality => (
                <option 
                  key={quality.format_id}
                  value={quality.format_id}
                >
                  {formatVideoQuality(quality)}
                </option>
              ))}
            </select>
            <button 
              onClick={startVideoDownload}
              disabled={!selectedVideoQuality || isDownloading}
              className="w-full gradient-primary hover:opacity-90 transition-opacity duration-200 py-3 px-4 rounded-lg text-white font-medium disabled:opacity-50"
              data-testid="button-download-video"
            >
              <i className="fas fa-download mr-2"></i>
              {isDownloading ? 'Starting...' : 'Download Video'}
            </button>
          </div>
          
          {/* Audio Download */}
          <div className="space-y-3">
            <h4 className="font-semibold text-foreground flex items-center">
              <i className="fas fa-music mr-2 text-secondary"></i>
              Audio Download
            </h4>
            <select 
              value={selectedAudioQuality}
              onChange={(e) => setSelectedAudioQuality(e.target.value)}
              className="w-full glass border border-border rounded-lg px-3 py-2 bg-background text-foreground focus:ring-2 focus:ring-secondary outline-none"
              data-testid="select-audio-quality"
            >
              <option value="">Select Audio Quality</option>
              {audioQualities.map(quality => (
                <option 
                  key={quality.format_id}
                  value={quality.format_id}
                >
                  {formatAudioQuality(quality)}
                </option>
              ))}
            </select>
            <button 
              onClick={startAudioDownload}
              disabled={!selectedAudioQuality || isDownloading}
              className="w-full gradient-secondary hover:opacity-90 transition-opacity duration-200 py-3 px-4 rounded-lg text-white font-medium disabled:opacity-50"
              data-testid="button-download-audio"
            >
              <i className="fas fa-download mr-2"></i>
              {isDownloading ? 'Starting...' : 'Download Audio'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}