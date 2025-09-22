import React, { useState } from 'react'

interface Suggestion {
  text: string
  icon: string
}

interface GeminiSearchBarProps {
  isSearching: boolean
  onSearch: (query: string) => void
}

export function GeminiSearchBar({ isSearching, onSearch }: GeminiSearchBarProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)

  const suggestions: Suggestion[] = [
    { text: 'never gonna give you up', icon: 'fas fa-clock text-muted-foreground' },
    { text: 'trending music 2024', icon: 'fas fa-fire text-orange-400' },
    { text: 'best of beethoven', icon: 'fas fa-star text-yellow-400' },
    { text: 'funny cat videos compilation', icon: 'fas fa-laugh text-green-400' },
    { text: 'programming tutorials python', icon: 'fas fa-code text-blue-400' }
  ]

  const handleSearch = () => {
    if (!searchQuery.trim() || isSearching) return
    
    setShowSuggestions(false)
    onSearch(searchQuery.trim())
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
    setShowSuggestions(e.target.value.length > 2)
  }

  const selectSuggestion = (text: string) => {
    setSearchQuery(text)
    setShowSuggestions(false)
    onSearch(text)
  }

  const closeSuggestions = () => {
    setTimeout(() => {
      setShowSuggestions(false)
    }, 200)
  }

  return (
    <section className="text-center mb-12">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="space-y-4">
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
            AI-Powered YouTube Search
          </h2>
          <p className="text-muted-foreground text-lg">
            Type any song, artist, or video description. Gemini AI will find exactly what you're looking for.
          </p>
        </div>
        
        {/* Search Bar */}
        <div className="relative">
          <div 
            className={`glass rounded-2xl p-1 transition-all duration-300 ${isSearching ? 'search-pulse' : ''}`}
          >
            <div className="flex items-center space-x-4 p-4">
              <div className="flex-shrink-0">
                <i className="fas fa-search text-muted-foreground text-xl"></i>
              </div>
              <input 
                value={searchQuery}
                type="text" 
                placeholder="Try: 'latest Taylor Swift song' or 'funny cat videos'"
                className="flex-1 bg-transparent text-foreground placeholder-muted-foreground outline-none text-lg"
                onKeyUp={handleKeyPress}
                onChange={handleInput}
                onBlur={closeSuggestions}
                data-testid="input-search"
              />
              <button 
                onClick={handleSearch}
                disabled={!searchQuery.trim() || isSearching}
                className="gradient-primary hover:opacity-90 transition-opacity duration-200 px-6 py-3 rounded-xl text-white font-medium disabled:opacity-50"
                data-testid="button-search"
              >
                <i className="fas fa-magic-wand-sparkles mr-2"></i>
                {isSearching ? 'Searching...' : 'Search'}
              </button>
            </div>
          </div>
          
          {/* Search Suggestions */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 glass-card rounded-xl p-4 z-10 animate-fade-in">
              <div className="space-y-2">
                {suggestions.map((suggestion) => (
                  <button 
                    key={suggestion.text}
                    onClick={() => selectSuggestion(suggestion.text)}
                    className="w-full text-left hover:bg-white/5 p-2 rounded-lg transition-colors flex items-center"
                    data-testid="button-suggestion"
                  >
                    <i className={suggestion.icon + " mr-2"}></i>
                    {suggestion.text}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}