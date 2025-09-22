import { useState } from 'react'
import type { VideoQuality } from '../../shared/schema'

export function useYtDlp() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getQualities = async (url: string): Promise<VideoQuality[]> => {
    setIsLoading(true)
    setError(null)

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
      const errorMessage = err instanceof Error ? err.message : 'Failed to get video qualities'
      setError(errorMessage)
      console.error('yt-dlp qualities error:', err)
      
      // Return fallback qualities
      return [
        { format_id: 'best', ext: 'mp4', resolution: 'best', filesize: null },
        { format_id: 'worst', ext: 'mp4', resolution: 'worst', filesize: null }
      ]
    } finally {
      setIsLoading(false)
    }
  }

  return {
    getQualities,
    isLoading,
    error
  }
}