<template>
  <div 
    class="glass-card rounded-xl overflow-hidden hover:scale-105 transition-transform duration-300 cursor-pointer animate-fade-in"
    :style="{ animationDelay: `${animationDelay}ms` }"
    data-testid="card-video"
  >
    <img 
      :src="video.thumbnail" 
      :alt="video.title" 
      class="w-full h-48 object-cover"
      @error="handleImageError"
    >
    <div class="p-4 space-y-3">
      <h4 class="font-semibold text-foreground line-clamp-2" :title="video.title" data-testid="text-video-title">
        {{ video.title }}
      </h4>
      <div class="flex items-center space-x-4 text-sm text-muted-foreground">
        <span data-testid="text-channel">{{ video.channel }}</span>
        <span data-testid="text-views">{{ formatViews(video.views) }}</span>
        <span data-testid="text-duration">{{ video.duration }}</span>
      </div>
      <div class="flex space-x-2">
        <button 
          @click="handlePlay"
          class="flex-1 gradient-primary hover:opacity-90 transition-opacity duration-200 py-2 px-4 rounded-lg text-white font-medium"
          data-testid="button-play"
        >
          <i class="fas fa-play mr-2"></i>
          Play
        </button>
        <button 
          @click="handleDownload"
          class="flex-1 glass hover:bg-white/10 transition-colors duration-200 py-2 px-4 rounded-lg border border-border"
          data-testid="button-download"
        >
          <i class="fas fa-download mr-2"></i>
          Download
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Video } from '../types'

const props = defineProps<{
  video: Video
  animationDelay?: number
}>()

const emit = defineEmits<{
  play: [video: Video]
  download: [video: Video]
}>()

const handlePlay = () => {
  emit('play', props.video)
}

const handleDownload = () => {
  emit('download', props.video)
}

const handleImageError = (event: Event) => {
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
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.animate-fade-in {
  opacity: 0;
  transform: translateY(20px);
  animation: fadeIn 0.5s ease-out forwards;
}

@keyframes fadeIn {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
