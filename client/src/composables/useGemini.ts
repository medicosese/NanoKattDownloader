import { ref, readonly } from 'vue'
import type { Video } from '../types'

export function useGemini() {
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const searchVideos = async (query: string, offset = 0): Promise<Video[]> => {
    isLoading.value = true
    error.value = null

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query, offset })
      })

      if (!response.ok) {
        throw new Error(`Search failed: ${response.statusText}`)
      }

      const data = await response.json()
      return data.videos || []
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Search failed'
      console.error('Gemini search error:', err)
      return []
    } finally {
      isLoading.value = false
    }
  }

  return {
    searchVideos,
    isLoading: readonly(isLoading),
    error: readonly(error)
  }
}
