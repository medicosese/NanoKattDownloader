import React, { useState, useEffect } from 'react'
import { queryClient } from "./lib/queryClient"
import { QueryClientProvider } from "@tanstack/react-query"
import { Toaster } from "@/components/ui/toaster"
import { TooltipProvider } from "@/components/ui/tooltip"
import { GeminiSearchBar } from './components/GeminiSearchBar'
import { VideoCard } from './components/VideoCard'
import { PlayerModal } from './components/PlayerModal'
import { DownloadModal } from './components/DownloadModal'
import { DownloadProgress } from './components/DownloadProgress'
import { HistorySidebar } from './components/HistorySidebar'
import { useGemini } from './hooks/useGemini'
import { useYtDlp } from './hooks/useYtDlp'
import { useDownload } from './hooks/useDownload'
import type { Video, VideoQuality, HistoryItem } from '../shared/schema'

function NanKattDownloader() {
  // State
  const [searchResults, setSearchResults] = useState<Video[]>([])
  const [currentVideo, setCurrentVideo] = useState<Video | null>(null)
  const [downloadVideo, setDownloadVideo] = useState<Video | null>(null)
  const [videoQualities, setVideoQualities] = useState<VideoQuality[]>([])
  const [downloadQualities, setDownloadQualities] = useState<VideoQuality[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024)
  const [lastQuery, setLastQuery] = useState('')

  // Hooks
  const { searchVideos } = useGemini()
  const { getQualities } = useYtDlp()
  const { 
    activeDownloads, 
    downloadHistory, 
    startDownload: beginDownload,
    cancelDownload,
    clearHistory 
  } = useDownload()

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Search functionality
  const handleSearch = async (query: string) => {
    if (!query.trim()) return
    
    setIsSearching(true)
    setLastQuery(query)
    
    try {
      const results = await searchVideos(query)
      setSearchResults(results)
    } catch (error) {
      console.error('Search failed:', error)
      // TODO: Show toast notification
    } finally {
      setIsSearching(false)
    }
  }

  const loadMore = async () => {
    if (!lastQuery || isLoadingMore) return
    
    setIsLoadingMore(true)
    try {
      const moreResults = await searchVideos(lastQuery, searchResults.length)
      setSearchResults(prev => [...prev, ...moreResults])
    } catch (error) {
      console.error('Load more failed:', error)
    } finally {
      setIsLoadingMore(false)
    }
  }

  // Player functionality
  const openPlayer = async (video: Video) => {
    setCurrentVideo(video)
    try {
      const qualities = await getQualities(video.url)
      setVideoQualities(qualities)
    } catch (error) {
      console.error('Failed to get video qualities:', error)
      setVideoQualities([{ format_id: 'best', ext: 'mp4', resolution: 'best', filesize: null }])
    }
  }

  const closePlayer = () => {
    setCurrentVideo(null)
    setVideoQualities([])
  }

  const changeQuality = (quality: VideoQuality) => {
    // TODO: Update YouTube iframe with new quality
    console.log('Changing quality to:', quality)
  }

  // Download functionality
  const openDownloadModal = async (video: Video) => {
    setDownloadVideo(video)
    try {
      const qualities = await getQualities(video.url)
      setDownloadQualities(qualities)
    } catch (error) {
      console.error('Failed to get download qualities:', error)
      setDownloadQualities([{ format_id: 'best', ext: 'mp4', resolution: 'best', filesize: null }])
    }
  }

  const closeDownloadModal = () => {
    setDownloadVideo(null)
    setDownloadQualities([])
  }

  const startDownload = (type: 'video' | 'audio', quality: VideoQuality) => {
    if (!downloadVideo) return
    
    beginDownload({
      video: downloadVideo,
      type,
      quality
    })
    
    closeDownloadModal()
  }

  // History functionality
  const toggleHistory = () => {
    setIsHistoryOpen(!isHistoryOpen)
  }

  const closeHistory = () => {
    setIsHistoryOpen(false)
  }

  const handleRedownload = (item: HistoryItem) => {
    beginDownload({
      video: {
        id: item.videoId,
        title: item.title,
        channel: item.channel,
        url: item.url,
        thumbnail: item.thumbnail || '',
        duration: item.duration,
        views: item.views
      },
      type: item.type as 'video' | 'audio',
      quality: { format_id: item.quality, ext: item.type === 'audio' ? 'mp3' : 'mp4', resolution: item.quality, filesize: null }
    })
  }

  const openFile = async (item: HistoryItem) => {
    try {
      await fetch(`/api/downloads/open/${item.id}`, { method: 'POST' })
    } catch (error) {
      console.error('Failed to open file:', error)
    }
  }

  return (
    <div className="min-h-screen relative bg-background text-foreground">
      {/* Background Pattern */}
      <div className="fixed inset-0 opacity-10">
        <div className="absolute inset-0" style={{backgroundImage: "radial-gradient(circle at 25% 25%, hsl(265 85% 58%) 0%, transparent 50%), radial-gradient(circle at 75% 75%, hsl(200 85% 55%) 0%, transparent 50%)"}}></div>
      </div>
      
      {/* Header */}
      <header className="relative z-10 glass border-b border-border/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center">
                <i className="fas fa-download text-white text-lg"></i>
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                NanKatt Downloader
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <button 
                onClick={toggleHistory}
                className="glass-card hover:bg-white/10 transition-colors duration-200 p-3 rounded-lg" 
                data-testid="button-toggle-history">
                <i className="fas fa-history text-muted-foreground"></i>
              </button>
              
              <button className="glass-card hover:bg-white/10 transition-colors duration-200 p-3 rounded-lg">
                <i className="fas fa-cog text-muted-foreground"></i>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 container mx-auto px-4 py-8">
        {/* Search Section */}
        <GeminiSearchBar onSearch={handleSearch} isSearching={isSearching} />
        
        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-semibold">Search Results</h3>
              <button 
                onClick={loadMore}
                disabled={isLoadingMore}
                className="gradient-secondary hover:opacity-90 transition-opacity duration-200 px-4 py-2 rounded-lg text-white font-medium disabled:opacity-50"
                data-testid="button-load-more">
                <i className="fas fa-plus mr-2"></i>
                {isLoadingMore ? 'Loading...' : 'More Results'}
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {searchResults.map((video, index) => (
                <VideoCard 
                  key={video.id}
                  video={video}
                  animationDelay={index * 100}
                  onPlay={openPlayer}
                  onDownload={openDownloadModal}
                />
              ))}
            </div>
          </div>
        )}
        
        {/* Active Downloads */}
        <DownloadProgress 
          downloads={activeDownloads}
          onCancel={cancelDownload}
        />
        
        {/* Empty State */}
        {!isSearching && searchResults.length === 0 && (
          <div className="text-center py-16">
            <div className="max-w-md mx-auto space-y-4">
              <div className="w-24 h-24 mx-auto bg-muted rounded-full flex items-center justify-center">
                <i className="fas fa-search text-4xl text-muted-foreground"></i>
              </div>
              <h3 className="text-xl font-semibold text-foreground">No searches yet</h3>
              <p className="text-muted-foreground">Use the search bar above to find YouTube videos with AI-powered search.</p>
            </div>
          </div>
        )}
      </main>

      {/* Player Modal */}
      {currentVideo && (
        <PlayerModal 
          video={currentVideo}
          qualities={videoQualities}
          onClose={closePlayer}
          onQualityChange={changeQuality}
        />
      )}
      
      {/* Download Modal */}
      {downloadVideo && (
        <DownloadModal 
          video={downloadVideo}
          qualities={downloadQualities}
          onClose={closeDownloadModal}
          onStartDownload={startDownload}
        />
      )}

      {/* History Sidebar */}
      <HistorySidebar 
        isOpen={isHistoryOpen}
        history={downloadHistory}
        onClose={closeHistory}
        onReDownload={handleRedownload}
        onOpenFile={openFile}
        onClearHistory={clearHistory}
      />

      {/* Mobile Menu Overlay */}
      {isHistoryOpen && isMobile && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={closeHistory}
        ></div>
      )}
    </div>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <NanKattDownloader />
      </TooltipProvider>
    </QueryClientProvider>
  )
}

export default App