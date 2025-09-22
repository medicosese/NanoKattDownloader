<template>
  <section class="mb-12">
    <h3 class="text-2xl font-semibold mb-6">Active Downloads</h3>
    
    <div class="space-y-4">
      <div 
        v-for="download in downloads" 
        :key="download.id"
        class="glass-card rounded-xl p-4"
        data-testid="card-download"
      >
        <div class="flex items-center space-x-4">
          <div class="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
            <i 
              :class="download.type === 'audio' ? 'fas fa-music' : 'fas fa-video'"
              class="text-2xl text-muted-foreground"
            ></i>
          </div>
          <div class="flex-1 min-w-0">
            <h4 class="font-medium text-foreground truncate" data-testid="text-download-title">
              {{ download.title }}
            </h4>
            <div class="flex items-center space-x-4 text-sm text-muted-foreground mt-1">
              <span data-testid="text-download-quality">{{ formatQuality(download) }}</span>
              <span data-testid="text-download-size">{{ formatSize(download.totalSize) }}</span>
              <span v-if="download.speed" data-testid="text-download-speed">{{ formatSpeed(download.speed) }}</span>
              <span v-if="download.eta && download.status === 'downloading'" data-testid="text-download-eta">
                {{ formatETA(download.eta) }} left
              </span>
              <span v-else-if="download.status === 'completed'" class="text-green-400" data-testid="text-download-complete">
                Complete
              </span>
              <span v-else-if="download.status === 'error'" class="text-red-400" data-testid="text-download-error">
                Error
              </span>
            </div>
            
            <!-- Progress Bar -->
            <div class="mt-3">
              <div class="flex items-center justify-between text-xs text-muted-foreground mb-1">
                <span :class="{ 'text-green-400': download.status === 'completed' }" data-testid="text-download-progress">
                  {{ Math.round(download.progress) }}%
                </span>
                <span data-testid="text-download-bytes">
                  {{ formatSize(download.downloadedSize) }} / {{ formatSize(download.totalSize) }}
                </span>
              </div>
              <div class="w-full bg-muted rounded-full h-2">
                <div 
                  class="h-2 rounded-full transition-all duration-300"
                  :class="getProgressBarClass(download)"
                  :style="{ width: `${Math.min(download.progress, 100)}%` }"
                ></div>
              </div>
            </div>
          </div>
          <button 
            v-if="download.status === 'downloading'"
            @click="handleCancel(download.id)"
            class="glass hover:bg-red-500/20 transition-colors duration-200 p-2 rounded-lg border border-red-500/30"
            data-testid="button-cancel-download"
          >
            <i class="fas fa-times text-red-400"></i>
          </button>
          <button 
            v-else-if="download.status === 'completed'"
            @click="handleOpenFile(download)"
            class="glass hover:bg-green-500/20 transition-colors duration-200 p-2 rounded-lg border border-green-500/30"
            data-testid="button-open-file"
          >
            <i class="fas fa-folder-open text-green-400"></i>
          </button>
          <button 
            v-else-if="download.status === 'error'"
            @click="handleRetry(download)"
            class="glass hover:bg-yellow-500/20 transition-colors duration-200 p-2 rounded-lg border border-yellow-500/30"
            data-testid="button-retry-download"
          >
            <i class="fas fa-refresh text-yellow-400"></i>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { DownloadItem } from '../types'

const props = defineProps<{
  downloads: DownloadItem[]
}>()

const emit = defineEmits<{
  cancel: [id: string]
  openFile: [download: DownloadItem]
  retry: [download: DownloadItem]
}>()

const handleCancel = (id: string) => {
  emit('cancel', id)
}

const handleOpenFile = (download: DownloadItem) => {
  emit('openFile', download)
}

const handleRetry = (download: DownloadItem) => {
  emit('retry', download)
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
</script>

<style scoped>
.progress-bar {
  background: linear-gradient(90deg, hsl(265 85% 58%) 0%, hsl(200 85% 55%) 50%, hsl(180 85% 60%) 100%);
  background-size: 200% 100%;
  animation: shimmer 2s infinite;
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
</style>
