# 🎯 NanKatt Downloader

**AI-Powered YouTube Downloader with Real-Time Progress**

NanKatt Downloader is a modern web application that combines Google Gemini AI with yt-dlp to create the ultimate YouTube video discovery and download experience. Simply type any description, and AI will find the perfect videos for you.

## ✨ Features

- **🤖 AI-Powered Search**: Google Gemini 2.5 Flash interprets natural language queries
- **📺 Live Video Player**: Stream videos directly with quality selection
- **⬇️ Smart Downloads**: Video and audio downloads with real-time progress
- **📊 Live Progress Tracking**: Server-Sent Events for 60fps smooth progress bars
- **📚 Download History**: Track and manage all your downloads
- **📱 Mobile-First Design**: Responsive with swipe gestures and PWA-ready
- **🎨 Glassmorphism UI**: Modern dark theme with beautiful blur effects
- **⚡ Lightning Fast**: Vue 3 + Vite for instant development and builds

## 🚀 Quick Start

### Prerequisites

1. **Install yt-dlp** (required for video processing):
   ```bash
   # macOS
   brew install yt-dlp
   
   # Linux
   curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp
   chmod a+rx /usr/local/bin/yt-dlp
   
   # Windows
   # Download from https://github.com/yt-dlp/yt-dlp/releases
   ```

2. **Get Google Gemini API Key** (free):
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a free API key

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd nankatt-downloader

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY

# Start the development server
npm run dev
