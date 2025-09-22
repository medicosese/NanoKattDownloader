<template>
  <div class="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
    <div class="glass-card rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden animate-scale-in">
      <!-- Modal Header -->
      <div class="flex items-center justify-between p-6 border-b border-border/50">
        <h3 class="text-xl font-semibold text-foreground">Video Player</h3>
        <div class="flex items-center space-x-4">
          <QualityPicker 
            :qualities="qualities"
            :selected="selectedQuality"
            @change="handleQualityChange"
          />
          
          <button 
            @click="handleClose"
            class="glass hover:bg-red-500/20 transition-colors duration-200 p-2 rounded-lg border border-red-500/30"
            data-testid="button-close-player"
          >
            <i class="fas fa-times text-red-400"></i>
          </button>
        </div>
      </div>
      
      <!-- Video Player -->
      <div class="aspect-video bg-black relative">
        <iframe 
          ref="playerIframe"
          :src="playerUrl"
          class="w-full h-full"
          frameborder="0" 
          allowfullscreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          data-testid="iframe-player"
        ></iframe>
        
        <!-- Loading Overlay -->
        <div v-if="isLoading" class="absolute inset-0 flex items-center justify-center bg-black/50">
          <div class="flex items-center space-x-3 text-white">
            <i class="fas fa-spinner fa-spin text-xl"></i>
            <span>Loading player...</span>
          </div>
        </div>
      </div>
      
      <!-- Video Info -->
      <div class="p-6">
        <h4 class="text-lg font-semibold text-foreground mb-2" data-testid="text-player-title">
          {{ video.title }}
        </h4>
        <div class="flex items-center space-x-6 text-sm text-muted-foreground">
          <span data-testid="text-player-channel">{{ video.channel }}</span>
          <span data-testid="text-player-views">{{ video.views }}</span>
          <span data-testid="text-player-duration">{{ video.duration }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import QualityPicker from './QualityPicker.vue'
import type { Video, VideoQuality } from '../types'

const props = defineProps<{
  video: Video
  qualities: VideoQuality[]
}>()

const emit = defineEmits<{
  close: []
  qualityChange: [quality: VideoQuality]
}>()

const playerIframe = ref<HTMLIFrameElement>()
const selectedQuality = ref<VideoQuality | null>(null)
const isLoading = ref(true)

// Extract YouTube video ID from URL
const getYouTubeId = (url: string): string => {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/)
  return match ? match[1] : ''
}

const playerUrl = computed(() => {
  const videoId = getYouTubeId(props.video.url)
  if (!videoId) return 'about:blank'
  
  const params = new URLSearchParams({
    autoplay: '1',
    rel: '0',
    modestbranding: '1',
    controls: '1'
  })
  
  // Add quality parameter if available
  if (selectedQuality.value?.resolution) {
    params.set('vq', selectedQuality.value.resolution)
  }
  
  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`
})

const handleClose = () => {
  emit('close')
}

const handleQualityChange = (quality: VideoQuality) => {
  selectedQuality.value = quality
  isLoading.value = true
  emit('qualityChange', quality)
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    handleClose()
  }
}

const handleIframeLoad = () => {
  isLoading.value = false
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
  
  // Set default quality
  if (props.qualities.length > 0) {
    selectedQuality.value = props.qualities[0]
  }
  
  // Handle iframe load
  if (playerIframe.value) {
    playerIframe.value.addEventListener('load', handleIframeLoad)
  }
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.animate-scale-in {
  animation: scaleIn 0.2s ease-out;
}

@keyframes scaleIn {
  from { transform: scale(0.95); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
</style>
