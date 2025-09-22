import { useState } from 'react'
import type { Video } from '../../shared/schema'

export function useGemini() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const searchVideos = async (query: string, offset = 0): Promise<Video[]> => {
    setIsLoading(true)
    setError(null)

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
      const errorMessage = err instanceof Error ? err.message : 'Search failed'
      setError(errorMessage)
      console.error('Gemini search error:', err)
      return []
    } finally {
      setIsLoading(false)
    }
  }

  return {
    searchVideos,
    isLoading,
    error
  }
}