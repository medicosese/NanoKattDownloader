import React from 'react'
import type { Video } from '../../shared/schema'

interface VideoCardProps {
  video: Video
  animationDelay?: number
  onPlay: (video: Video) => void
  onDownload: (video: Video) => void
}

export function VideoCard({ video, animationDelay = 0, onPlay, onDownload }: VideoCardProps) {
  const handlePlay = () => {
    onPlay(video)
  }

  const handleDownload = () => {
    onDownload(video)
  }

  const handleImageError = (event: React.SyntheticEvent<HTMLImageElement, Event>) => {
    // Fallback to a default thumbnail if image fails to load
    const target = event.target as HTMLImageElement
    target.src = `https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=225`
  }

  const formatViews = (views: string | number): string => {
    if (typeof views === 'string') return views
    
    if (views >= 1000000000) {
      return `${(views / 1000000000).toFixed(1)}B views`
    } else if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M views`
    } else if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}K views`
    }
    return `${views} views`
  }

  return (
    <div 
      className="glass-card rounded-xl overflow-hidden hover:scale-105 transition-transform duration-300 cursor-pointer animate-fade-in"
      style={{ animationDelay: `${animationDelay}ms` }}
      data-testid="card-video"
    >
      <img 
        src={video.thumbnail} 
        alt={video.title} 
        className="w-full h-48 object-cover"
        onError={handleImageError}
      />
      <div className="p-4 space-y-3">
        <h4 className="font-semibold text-foreground line-clamp-2" title={video.title} data-testid="text-video-title">
          {video.title}
        </h4>
        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
          <span data-testid="text-channel">{video.channel}</span>
          <span data-testid="text-views">{formatViews(video.views)}</span>
          <span data-testid="text-duration">{video.duration}</span>
        </div>
        <div className="flex space-x-2">
          <button 
            onClick={handlePlay}
            className="flex-1 gradient-primary hover:opacity-90 transition-opacity duration-200 py-2 px-4 rounded-lg text-white font-medium"
            data-testid="button-play"
          >
            <i className="fas fa-play mr-2"></i>
            Play
          </button>
          <button 
            onClick={handleDownload}
            className="flex-1 glass hover:bg-white/10 transition-colors duration-200 py-2 px-4 rounded-lg border border-border"
            data-testid="button-download"
          >
            <i className="fas fa-download mr-2"></i>
            Download
          </button>
        </div>
      </div>
    </div>
  )
}