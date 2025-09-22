<template>
  <div class="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
    <div class="glass-card rounded-2xl w-full max-w-md animate-scale-in">
      <!-- Modal Header -->
      <div class="flex items-center justify-between p-6 border-b border-border/50">
        <h3 class="text-xl font-semibold text-foreground">Download Options</h3>
        <button 
          @click="handleClose"
          class="glass hover:bg-red-500/20 transition-colors duration-200 p-2 rounded-lg border border-red-500/30"
          data-testid="button-close-download-modal"
        >
          <i class="fas fa-times text-red-400"></i>
        </button>
      </div>
      
      <!-- Download Options -->
      <div class="p-6 space-y-6">
        <!-- Video Download -->
        <div class="space-y-3">
          <h4 class="font-semibold text-foreground flex items-center">
            <i class="fas fa-video mr-2 text-primary"></i>
            Video Download
          </h4>
          <select 
            v-model="selectedVideoQuality"
            class="w-full glass border border-border rounded-lg px-3 py-2 bg-background text-foreground focus:ring-2 focus:ring-primary outline-none"
            data-testid="select-video-quality"
          >
            <option value="">Select Video Quality</option>
            <option 
              v-for="quality in videoQualities" 
              :key="quality.format_id"
              :value="quality.format_id"
            >
              {{ formatVideoQuality(quality) }}
            </option>
          </select>
          <button 
            @click="startVideoDownload"
            :disabled="!selectedVideoQuality || isDownloading"
            class="w-full gradient-primary hover:opacity-90 transition-opacity duration-200 py-3 px-4 rounded-lg text-white font-medium disabled:opacity-50"
            data-testid="button-download-video"
          >
            <i class="fas fa-download mr-2"></i>
            {{ isDownloading ? 'Starting...' : 'Download Video' }}
          </button>
        </div>
        
        <!-- Audio Download -->
        <div class="space-y-3">
          <h4 class="font-semibold text-foreground flex items-center">
            <i class="fas fa-music mr-2 text-secondary"></i>
            Audio Download
          </h4>
          <select 
            v-model="selectedAudioQuality"
            class="w-full glass border border-border rounded-lg px-3 py-2 bg-background text-foreground focus:ring-2 focus:ring-secondary outline-none"
            data-testid="select-audio-quality"
          >
            <option value="">Select Audio Quality</option>
            <option 
              v-for="quality in audioQualities" 
              :key="quality.format_id"
              :value="quality.format_id"
            >
              {{ formatAudioQuality(quality) }}
            </option>
          </select>
          <button 
            @click="startAudioDownload"
            :disabled="!selectedAudioQuality || isDownloading"
            class="w-full gradient-secondary hover:opacity-90 transition-opacity duration-200 py-3 px-4 rounded-lg text-white font-medium disabled:opacity-50"
            data-testid="button-download-audio"
          >
            <i class="fas fa-download mr-2"></i>
            {{ isDownloading ? 'Starting...' : 'Download Audio' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { Video, VideoQuality } from '../types'

const props = defineProps<{
  video: Video
  qualities: VideoQuality[]
}>()

const emit = defineEmits<{
  close: []
  startDownload: [type: 'video' | 'audio', quality: VideoQuality]
}>()

const selectedVideoQuality = ref<string>('')
const selectedAudioQuality = ref<string>('')
const isDownloading = ref(false)

const videoQualities = computed(() => 
  props.qualities.filter(q => 
    q.ext !== 'mp3' && q.ext !== 'm4a' && q.ext !== 'webm' &&
    (q.resolution || q.format_id.includes('video'))
  )
)

const audioQualities = computed(() => {
  // Generate common audio quality options
  const audioOptions: VideoQuality[] = [
    { format_id: 'bestaudio', ext: 'mp3', resolution: '320kbps', filesize: null },
    { format_id: 'bestaudio[abr<=256]', ext: 'mp3', resolution: '256kbps', filesize: null },
    { format_id: 'bestaudio[abr<=192]', ext: 'mp3', resolution: '192kbps', filesize: null },
    { format_id: 'bestaudio[abr<=128]', ext: 'mp3', resolution: '128kbps', filesize: null },
  ]
  
  // Also include any actual audio formats from yt-dlp
  const actualAudioQualities = props.qualities.filter(q => 
    q.ext === 'mp3' || q.ext === 'm4a' || q.ext === 'webm'
  )
  
  return [...audioOptions, ...actualAudioQualities]
})

const handleClose = () => {
  if (!isDownloading.value) {
    emit('close')
  }
}

const startVideoDownload = () => {
  if (!selectedVideoQuality.value || isDownloading.value) return
  
  const quality = videoQualities.value.find(q => q.format_id === selectedVideoQuality.value)
  if (quality) {
    isDownloading.value = true
    emit('startDownload', 'video', quality)
  }
}

const startAudioDownload = () => {
  if (!selectedAudioQuality.value || isDownloading.value) return
  
  const quality = audioQualities.value.find(q => q.format_id === selectedAudioQuality.value)
  if (quality) {
    isDownloading.value = true
    emit('startDownload', 'audio', quality)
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
  if (event.key === 'Escape' && !isDownloading.value) {
    handleClose()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
  
  // Pre-select best qualities
  if (videoQualities.value.length > 0) {
    selectedVideoQuality.value = videoQualities.value[0].format_id
  }
  if (audioQualities.value.length > 0) {
    selectedAudioQuality.value = audioQualities.value[0].format_id
  }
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

select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 8px center;
  background-repeat: no-repeat;
  background-size: 16px 16px;
  padding-right: 32px;
}
</style>
