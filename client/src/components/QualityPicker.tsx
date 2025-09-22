import React, { useState, useEffect } from 'react'
import type { VideoQuality } from '../../shared/schema'

interface QualityPickerProps {
  qualities: VideoQuality[]
  selected?: VideoQuality | null
  onChange: (quality: VideoQuality) => void
}

export function QualityPicker({ qualities, selected, onChange }: QualityPickerProps) {
  const [selectedValue, setSelectedValue] = useState<string>('')

  // Watch for external selection changes
  useEffect(() => {
    if (selected) {
      setSelectedValue(selected.format_id)
    }
  }, [selected])

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value
    setSelectedValue(value)
    
    const quality = qualities.find(q => q.format_id === value)
    if (quality) {
      onChange(quality)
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

  return (
    <select 
      value={selectedValue}
      onChange={handleChange}
      className="glass border border-border rounded-lg px-3 py-2 bg-background text-foreground focus:ring-2 focus:ring-primary outline-none appearance-none bg-select-arrow"
      data-testid="select-quality"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
        backgroundPosition: 'right 8px center',
        backgroundRepeat: 'no-repeat',
        backgroundSize: '16px 16px',
        paddingRight: '32px'
      }}
    >
      <option value="">Select Quality</option>
      {qualities.map(quality => (
        <option 
          key={quality.format_id}
          value={quality.format_id}
          data-testid={`option-quality-${quality.format_id}`}
        >
          {formatQuality(quality)}
        </option>
      ))}
    </select>
  )
}