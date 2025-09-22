import React, { useState, useEffect, useRef } from 'react'
import { QualityPicker } from './QualityPicker'
import type { Video, VideoQuality } from '../../shared/schema'

interface PlayerModalProps {
  video: Video
  qualities: VideoQuality[]
  onClose: () => void
  onQualityChange: (quality: VideoQuality) => void
}

export function PlayerModal({ video, qualities, onClose, onQualityChange }: PlayerModalProps) {
  const [selectedQuality, setSelectedQuality] = useState<VideoQuality | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const playerIframeRef = useRef<HTMLIFrameElement>(null)

  // Extract YouTube video ID from URL
  const getYouTubeId = (url: string): string => {
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/)
    return match ? match[1] : ''
  }

  const getPlayerUrl = (): string => {
    const videoId = getYouTubeId(video.url)
    if (!videoId) return 'about:blank'
    
    const params = new URLSearchParams({
      autoplay: '1',
      rel: '0',
      modestbranding: '1',
      controls: '1'
    })
    
    // Add quality parameter if available
    if (selectedQuality?.resolution) {
      params.set('vq', selectedQuality.resolution)
    }
    
    return `https://www.youtube.com/embed/${videoId}?${params.toString()}`
  }

  const handleClose = () => {
    onClose()
  }

  const handleQualityChange = (quality: VideoQuality) => {
    setSelectedQuality(quality)
    setIsLoading(true)
    onQualityChange(quality)
  }

  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      handleClose()
    }
  }

  const handleIframeLoad = () => {
    setIsLoading(false)
  }

  useEffect(() => {
    document.addEventListener('keydown', handleKeydown)
    
    // Set default quality
    if (qualities.length > 0) {
      setSelectedQuality(qualities[0])
    }
    
    return () => {
      document.removeEventListener('keydown', handleKeydown)
    }
  }, [qualities])

  useEffect(() => {
    // Handle iframe load
    const iframe = playerIframeRef.current
    if (iframe) {
      iframe.addEventListener('load', handleIframeLoad)
      return () => iframe.removeEventListener('load', handleIframeLoad)
    }
  }, [])

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="glass-card rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden animate-scale-in">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-border/50">
          <h3 className="text-xl font-semibold text-foreground">Video Player</h3>
          <div className="flex items-center space-x-4">
            <QualityPicker 
              qualities={qualities}
              selected={selectedQuality}
              onChange={handleQualityChange}
            />
            
            <button 
              onClick={handleClose}
              className="glass hover:bg-red-500/20 transition-colors duration-200 p-2 rounded-lg border border-red-500/30"
              data-testid="button-close-player"
            >
              <i className="fas fa-times text-red-400"></i>
            </button>
          </div>
        </div>
        
        {/* Video Player */}
        <div className="aspect-video bg-black relative">
          <iframe 
            ref={playerIframeRef}
            src={getPlayerUrl()}
            className="w-full h-full"
            frameBorder="0" 
            allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            data-testid="iframe-player"
          ></iframe>
          
          {/* Loading Overlay */}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <div className="flex items-center space-x-3 text-white">
                <i className="fas fa-spinner fa-spin text-xl"></i>
                <span>Loading player...</span>
              </div>
            </div>
          )}
        </div>
        
        {/* Video Info */}
        <div className="p-6">
          <h4 className="text-lg font-semibold text-foreground mb-2" data-testid="text-player-title">
            {video.title}
          </h4>
          <div className="flex items-center space-x-6 text-sm text-muted-foreground">
            <span data-testid="text-player-channel">{video.channel}</span>
            <span data-testid="text-player-views">{video.views}</span>
            <span data-testid="text-player-duration">{video.duration}</span>
          </div>
        </div>
      </div>
    </div>
  )
}