<template>
  <section class="text-center mb-12">
    <div class="max-w-2xl mx-auto space-y-6">
      <div class="space-y-4">
        <h2 class="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
          AI-Powered YouTube Search
        </h2>
        <p class="text-muted-foreground text-lg">
          Type any song, artist, or video description. Gemini AI will find exactly what you're looking for.
        </p>
      </div>
      
      <!-- Search Bar -->
      <div class="relative">
        <div 
          class="glass rounded-2xl p-1 transition-all duration-300"
          :class="{ 'search-pulse': isSearching }"
        >
          <div class="flex items-center space-x-4 p-4">
            <div class="flex-shrink-0">
              <i class="fas fa-search text-muted-foreground text-xl"></i>
            </div>
            <input 
              v-model="searchQuery"
              type="text" 
              placeholder="Try: 'latest Taylor Swift song' or 'funny cat videos'"
              class="flex-1 bg-transparent text-foreground placeholder-muted-foreground outline-none text-lg"
              @keyup.enter="handleSearch"
              @input="handleInput"
              data-testid="input-search"
            >
            <button 
              @click="handleSearch"
              :disabled="!searchQuery.trim() || isSearching"
              class="gradient-primary hover:opacity-90 transition-opacity duration-200 px-6 py-3 rounded-xl text-white font-medium disabled:opacity-50"
              data-testid="button-search"
            >
              <i class="fas fa-magic-wand-sparkles mr-2"></i>
              {{ isSearching ? 'Searching...' : 'Search' }}
            </button>
          </div>
        </div>
        
        <!-- Search Suggestions -->
        <div 
          v-if="showSuggestions && suggestions.length > 0"
          class="absolute top-full left-0 right-0 mt-2 glass-card rounded-xl p-4 z-10 animate-fade-in"
        >
          <div class="space-y-2">
            <button 
              v-for="suggestion in suggestions"
              :key="suggestion.text"
              @click="selectSuggestion(suggestion.text)"
              class="w-full text-left hover:bg-white/5 p-2 rounded-lg transition-colors flex items-center"
              data-testid="button-suggestion"
            >
              <i :class="suggestion.icon" class="mr-2"></i>
              {{ suggestion.text }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

interface Suggestion {
  text: string
  icon: string
}

const props = defineProps<{
  isSearching: boolean
}>()

const emit = defineEmits<{
  search: [query: string]
}>()

const searchQuery = ref('')
const showSuggestions = ref(false)

const suggestions = ref<Suggestion[]>([
  { text: 'never gonna give you up', icon: 'fas fa-clock text-muted-foreground' },
  { text: 'trending music 2024', icon: 'fas fa-fire text-orange-400' },
  { text: 'best of beethoven', icon: 'fas fa-star text-yellow-400' },
  { text: 'funny cat videos compilation', icon: 'fas fa-laugh text-green-400' },
  { text: 'programming tutorials python', icon: 'fas fa-code text-blue-400' }
])

const handleSearch = () => {
  if (!searchQuery.value.trim() || props.isSearching) return
  
  showSuggestions.value = false
  emit('search', searchQuery.value.trim())
}

const handleInput = () => {
  showSuggestions.value = searchQuery.value.length > 2
}

const selectSuggestion = (text: string) => {
  searchQuery.value = text
  showSuggestions.value = false
  emit('search', text)
}

// Close suggestions when clicking outside
const closeSuggestions = () => {
  setTimeout(() => {
    showSuggestions.value = false
  }, 200)
}
</script>

<style scoped>
.search-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.8; }
}

.animate-fade-in {
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
