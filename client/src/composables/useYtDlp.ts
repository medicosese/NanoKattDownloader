import { ref, readonly } from 'vue'
import type { VideoQuality } from '../types'

export function useYtDlp() {
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const getQualities = async (url: string): Promise<VideoQuality[]> => {
    isLoading.value = true
    error.value = null

    try {
      const response = await fetch('/api/qualities', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url })
      })

      if (!response.ok) {
        throw new Error(`Failed to get qualities: ${response.statusText}`)
      }

      const data = await response.json()
      return data.qualities || []
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to get video qualities'
      console.error('yt-dlp qualities error:', err)
      
      // Return fallback qualities
      return [
        { format_id: 'best', ext: 'mp4', resolution: 'best', filesize: null },
        { format_id: 'worst', ext: 'mp4', resolution: 'worst', filesize: null }
      ]
    } finally {
      isLoading.value = false
    }
  }

  return {
    getQualities,
    isLoading: readonly(isLoading),
    error: readonly(error)
  }
}
