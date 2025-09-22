<template>
  <div 
    class="fixed right-0 top-0 h-full w-80 glass border-l border-border/50 transition-transform duration-300 z-40"
    :class="{ 'translate-x-full': !isOpen }"
  >
    <div class="p-6 h-full overflow-y-auto">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-xl font-semibold text-foreground">Download History</h3>
        <button 
          @click="handleClose"
          class="glass hover:bg-white/10 transition-colors duration-200 p-2 rounded-lg"
          data-testid="button-close-history"
        >
          <i class="fas fa-times text-muted-foreground"></i>
        </button>
      </div>
      
      <!-- History Items -->
      <div v-if="history.length > 0" class="space-y-4">
        <div 
          v-for="item in history" 
          :key="item.id"
          class="glass-card rounded-lg p-4"
          data-testid="card-history-item"
        >
          <div class="flex items-start space-x-3">
            <div class="w-12 h-12 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
              <i 
                :class="item.type === 'audio' ? 'fas fa-music' : 'fas fa-video'"
                class="text-muted-foreground"
              ></i>
            </div>
            <div class="flex-1 min-w-0">
              <h4 class="font-medium text-foreground text-sm line-clamp-2" data-testid="text-history-title">
                {{ item.title }}
              </h4>
              <div class="flex items-center space-x-2 text-xs text-muted-foreground mt-1">
                <span data-testid="text-history-quality">{{ item.quality }}</span>
                <span data-testid="text-history-size">{{ formatFileSize(item.fileSize) }}</span>
              </div>
              <div class="text-xs text-muted-foreground mt-1" data-testid="text-history-date">
                Downloaded {{ formatDate(item.downloadedAt) }}
              </div>
              
              <div class="flex space-x-2 mt-3">
                <button 
                  @click="handleOpenFile(item)"
                  class="flex-1 glass hover:bg-white/10 transition-colors duration-200 py-1 px-2 rounded text-xs"
                  data-testid="button-open-history-file"
                >
                  <i class="fas fa-folder-open mr-1"></i>
                  Open
                </button>
                <button 
                  @click="handleRedownload(item)"
                  class="flex-1 gradient-primary hover:opacity-90 transition-opacity duration-200 py-1 px-2 rounded text-xs text-white"
                  data-testid="button-redownload"
                >
                  <i class="fas fa-download mr-1"></i>
                  Re-download
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Empty State -->
      <div v-else class="text-center py-8">
        <div class="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
          <i class="fas fa-history text-2xl text-muted-foreground"></i>
        </div>
        <h4 class="font-medium text-foreground mb-2">No downloads yet</h4>
        <p class="text-sm text-muted-foreground">Your download history will appear here</p>
      </div>
      
      <!-- Clear History Button -->
      <div v-if="history.length > 0" class="mt-6 pt-6 border-t border-border/50">
        <button 
          @click="handleClearHistory"
          class="w-full glass hover:bg-red-500/20 transition-colors duration-200 py-2 px-4 rounded-lg border border-red-500/30 text-red-400"
          data-testid="button-clear-history"
        >
          <i class="fas fa-trash mr-2"></i>
          Clear All History
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { HistoryItem } from '../types'

const props = defineProps<{
  isOpen: boolean
  history: HistoryItem[]
}>()

const emit = defineEmits<{
  close: []
  reDownload: [item: HistoryItem]
  openFile: [item: HistoryItem]
  clearHistory: []
}>()

const handleClose = () => {
  emit('close')
}

const handleRedownload = (item: HistoryItem) => {
  emit('reDownload', item)
}

const handleOpenFile = (item: HistoryItem) => {
  emit('openFile', item)
}

const handleClearHistory = () => {
  if (confirm('Are you sure you want to clear all download history?')) {
    emit('clearHistory')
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
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
