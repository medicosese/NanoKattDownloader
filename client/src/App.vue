<template>
  <div class="min-h-screen relative bg-background text-foreground">
    <!-- Background Pattern -->
    <div class="fixed inset-0 opacity-10">
      <div class="absolute inset-0" style="background-image: radial-gradient(circle at 25% 25%, hsl(265 85% 58%) 0%, transparent 50%), radial-gradient(circle at 75% 75%, hsl(200 85% 55%) 0%, transparent 50%);"></div>
    </div>
    
    <!-- Header -->
    <header class="relative z-10 glass border-b border-border/50">
      <div class="container mx-auto px-4 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center">
              <i class="fas fa-download text-white text-lg"></i>
            </div>
            <h1 class="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              NanKatt Downloader
            </h1>
          </div>
          
          <div class="flex items-center space-x-4">
            <button 
              @click="toggleHistory"
              class="glass-card hover:bg-white/10 transition-colors duration-200 p-3 rounded-lg" 
              data-testid="button-toggle-history">
              <i class="fas fa-history text-muted-foreground"></i>
            </button>
            
            <button class="glass-card hover:bg-white/10 transition-colors duration-200 p-3 rounded-lg">
              <i class="fas fa-cog text-muted-foreground"></i>
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="relative z-10 container mx-auto px-4 py-8">
      <!-- Search Section -->
      <GeminiSearchBar @search="handleSearch" :is-searching="isSearching" />
      
      <!-- Search Results -->
      <div v-if="searchResults.length > 0" class="mb-12">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-2xl font-semibold">Search Results</h3>
          <button 
            @click="loadMore"
            :disabled="isLoadingMore"
            class="gradient-secondary hover:opacity-90 transition-opacity duration-200 px-4 py-2 rounded-lg text-white font-medium disabled:opacity-50"
            data-testid="button-load-more">
            <i class="fas fa-plus mr-2"></i>
            {{ isLoadingMore ? 'Loading...' : 'More Results' }}
          </button>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <VideoCard 
            v-for="(video, index) in searchResults" 
            :key="video.id"
            :video="video"
            :animation-delay="index * 100"
            @play="openPlayer"
            @download="openDownloadModal"
          />
        </div>
      </div>
      
      <!-- Active Downloads -->
      <DownloadProgress 
        v-if="activeDownloads.length > 0"
        :downloads="activeDownloads"
        @cancel="cancelDownload"
      />
      
      <!-- Empty State -->
      <div v-if="!isSearching && searchResults.length === 0" class="text-center py-16">
        <div class="max-w-md mx-auto space-y-4">
          <div class="w-24 h-24 mx-auto bg-muted rounded-full flex items-center justify-center">
            <i class="fas fa-search text-4xl text-muted-foreground"></i>
          </div>
          <h3 class="text-xl font-semibold text-foreground">No searches yet</h3>
          <p class="text-muted-foreground">Use the search bar above to find YouTube videos with AI-powered search.</p>
        </div>
      </div>
    </main>

    <!-- Player Modal -->
    <PlayerModal 
      v-if="currentVideo"
      :video="currentVideo"
      :qualities="videoQualities"
      @close="closePlayer"
      @quality-change="changeQuality"
    />
    
    <!-- Download Modal -->
    <DownloadModal 
      v-if="downloadVideo"
      :video="downloadVideo"
      :qualities="downloadQualities"
      @close="closeDownloadModal"
      @start-download="startDownload"
    />

    <!-- History Sidebar -->
    <HistorySidebar 
      :is-open="isHistoryOpen"
      :history="downloadHistory"
      @close="closeHistory"
      @re-download="handleRedownload"
      @open-file="openFile"
      @clear-history="clearHistory"
    />

    <!-- Mobile Menu Overlay -->
    <div 
      v-if="isHistoryOpen && isMobile" 
      class="fixed inset-0 bg-black/50 z-30 lg:hidden"
      @click="closeHistory"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import GeminiSearchBar from './components/GeminiSearchBar.vue'
import VideoCard from './components/VideoCard.vue'
import PlayerModal from './components/PlayerModal.vue'
import DownloadModal from './components/DownloadModal.vue'
import DownloadProgress from './components/DownloadProgress.vue'
import HistorySidebar from './components/HistorySidebar.vue'
import { useGemini } from './composables/useGemini'
import { useYtDlp } from './composables/useYtDlp'
import { useDownload } from './composables/useDownload'
import type { Video, VideoQuality, DownloadItem, HistoryItem } from './types'

// Reactive state
const searchResults = ref<Video[]>([])
const currentVideo = ref<Video | null>(null)
const downloadVideo = ref<Video | null>(null)
const videoQualities = ref<VideoQuality[]>([])
const downloadQualities = ref<VideoQuality[]>([])
const isSearching = ref(false)
const isLoadingMore = ref(false)
const isHistoryOpen = ref(false)
const isMobile = ref(window.innerWidth < 1024)
const lastQuery = ref('')

// Composables
const { searchVideos, isLoading: geminiLoading } = useGemini()
const { getQualities } = useYtDlp()
const { 
  activeDownloads, 
  downloadHistory, 
  startDownload: beginDownload,
  cancelDownload,
  clearHistory 
} = useDownload()

// Handle window resize
const handleResize = () => {
  isMobile.value = window.innerWidth < 1024
  if (!isMobile.value) {
    // Close overlay on desktop
  }
}

// Search functionality
const handleSearch = async (query: string) => {
  if (!query.trim()) return
  
  isSearching.value = true
  lastQuery.value = query
  
  try {
    const results = await searchVideos(query)
    searchResults.value = results
  } catch (error) {
    console.error('Search failed:', error)
    // TODO: Show toast notification
  } finally {
    isSearching.value = false
  }
}

const loadMore = async () => {
  if (!lastQuery.value || isLoadingMore.value) return
  
  isLoadingMore.value = true
  try {
    const moreResults = await searchVideos(lastQuery.value, searchResults.value.length)
    searchResults.value.push(...moreResults)
  } catch (error) {
    console.error('Load more failed:', error)
  } finally {
    isLoadingMore.value = false
  }
}

// Player functionality
const openPlayer = async (video: Video) => {
  currentVideo.value = video
  try {
    const qualities = await getQualities(video.url)
    videoQualities.value = qualities
  } catch (error) {
    console.error('Failed to get video qualities:', error)
    videoQualities.value = [{ format_id: 'best', ext: 'mp4', resolution: 'best', filesize: null }]
  }
}

const closePlayer = () => {
  currentVideo.value = null
  videoQualities.value = []
}

const changeQuality = (quality: VideoQuality) => {
  // TODO: Update YouTube iframe with new quality
  console.log('Changing quality to:', quality)
}

// Download functionality
const openDownloadModal = async (video: Video) => {
  downloadVideo.value = video
  try {
    const qualities = await getQualities(video.url)
    downloadQualities.value = qualities
  } catch (error) {
    console.error('Failed to get download qualities:', error)
    downloadQualities.value = [{ format_id: 'best', ext: 'mp4', resolution: 'best', filesize: null }]
  }
}

const closeDownloadModal = () => {
  downloadVideo.value = null
  downloadQualities.value = []
}

const startDownload = (type: 'video' | 'audio', quality: VideoQuality) => {
  if (!downloadVideo.value) return
  
  beginDownload({
    video: downloadVideo.value,
    type,
    quality
  })
  
  closeDownloadModal()
}

// History functionality
const toggleHistory = () => {
  isHistoryOpen.value = !isHistoryOpen.value
}

const closeHistory = () => {
  isHistoryOpen.value = false
}

const handleRedownload = (item: HistoryItem) => {
  beginDownload({
    video: {
      id: item.videoId,
      title: item.title,
      channel: item.channel,
      url: item.url,
      thumbnail: item.thumbnail,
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

// Lifecycle
onMounted(() => {
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>
