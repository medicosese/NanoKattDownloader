<template>
  <select 
    v-model="selectedValue"
    @change="handleChange"
    class="glass border border-border rounded-lg px-3 py-2 bg-background text-foreground focus:ring-2 focus:ring-primary outline-none"
    data-testid="select-quality"
  >
    <option value="">Select Quality</option>
    <option 
      v-for="quality in qualities" 
      :key="quality.format_id"
      :value="quality.format_id"
      :data-testid="`option-quality-${quality.format_id}`"
    >
      {{ formatQuality(quality) }}
    </option>
  </select>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { VideoQuality } from '../types'

const props = defineProps<{
  qualities: VideoQuality[]
  selected?: VideoQuality | null
}>()

const emit = defineEmits<{
  change: [quality: VideoQuality]
}>()

const selectedValue = ref<string>('')

// Watch for external selection changes
watch(() => props.selected, (newSelected) => {
  if (newSelected) {
    selectedValue.value = newSelected.format_id
  }
}, { immediate: true })

const handleChange = () => {
  const quality = props.qualities.find(q => q.format_id === selectedValue.value)
  if (quality) {
    emit('change', quality)
  }
}

const formatQuality = (quality: VideoQuality): string => {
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
</script>

<style scoped>
select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 8px center;
  background-repeat: no-repeat;
  background-size: 16px 16px;
  padding-right: 32px;
}
</style>
