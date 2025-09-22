# Overview

NanKatt Downloader is an AI-powered YouTube video discovery and download application. It combines Google Gemini AI with yt-dlp to create a seamless video search, streaming, and download experience. Users can type natural language queries, which are interpreted by Gemini AI to find relevant YouTube videos. The application supports live video streaming with quality selection and downloading videos/audio with real-time progress tracking via Server-Sent Events.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The application uses React with TypeScript as the primary frontend framework, built with Vite for fast development and builds. The UI is constructed using shadcn/ui components with Tailwind CSS for styling, featuring a glassmorphism dark theme design. The architecture follows a component-based approach with custom hooks for data management and API interactions.

**Key Components:**
- **GeminiSearchBar**: Handles user search input with suggestions
- **VideoCard**: Displays search results with play/download actions
- **PlayerModal**: Embedded YouTube player with quality selection
- **DownloadModal**: Quality picker for video/audio downloads
- **DownloadProgress**: Real-time progress tracking with SSE
- **HistorySidebar**: Download history management

**State Management:**
Uses React hooks and React Query for server state management, with local state handled through useState and custom hooks (useGemini, useYtDlp, useDownload).

## Backend Architecture
Express.js server with TypeScript, integrated as middleware with Vite during development. The backend provides RESTful API endpoints and Server-Sent Events for real-time updates.

**Core Services:**
- **Gemini Service**: Integrates with Google Gemini 2.5 Flash API for AI-powered YouTube search
- **yt-dlp Service**: Spawns yt-dlp processes to extract video qualities and handle downloads
- **Download Service**: Manages SSE connections for real-time progress updates
- **Storage Service**: In-memory storage for download history and user data

**API Endpoints:**
- `POST /api/search`: AI-powered video search with pagination
- `POST /api/qualities`: Extract available video/audio qualities
- `POST /api/download/start`: Initiate downloads with progress tracking
- `GET /api/download/stream/:id`: SSE endpoint for progress updates

## Data Storage Solutions
The application uses Drizzle ORM with PostgreSQL for persistent data storage. The schema includes users and download history tables. During development, an in-memory storage adapter is used for rapid prototyping.

**Database Schema:**
- **users**: User authentication and profiles
- **download_history**: Track completed downloads with metadata

## Authentication and Authorization
Basic authentication system implemented with user sessions. The current implementation uses in-memory storage but is designed to work with PostgreSQL sessions via connect-pg-simple.

## Real-time Communication
Server-Sent Events (SSE) provide real-time download progress updates with 60fps smooth animations. Each download gets a unique stream connection that broadcasts progress, speed, ETA, and status updates.

# External Dependencies

## AI Integration
- **Google Gemini 2.5 Flash**: Powers natural language video search through the @google/genai package
- **API Requirements**: Requires GEMINI_API_KEY environment variable

## Video Processing
- **yt-dlp**: External binary dependency for YouTube video processing, quality extraction, and downloading
- **System Requirement**: Must be installed separately on the host system

## Database
- **Neon Database**: PostgreSQL hosting via @neondatabase/serverless
- **Drizzle ORM**: Database toolkit with migrations support
- **Connection**: Requires DATABASE_URL environment variable

## UI Framework
- **Radix UI**: Headless component primitives for accessible UI
- **shadcn/ui**: Pre-built component library
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide Icons**: Icon library for UI elements

## Development Tools
- **Vite**: Build tool with hot module replacement
- **TypeScript**: Type safety across frontend and backend
- **React Query**: Server state management and caching
- **PostCSS**: CSS processing with autoprefixer

## Deployment
- **Static Hosting Ready**: Builds to dist/ folder for static deployment
- **Environment Variables**: GEMINI_API_KEY and DATABASE_URL required
- **System Dependencies**: yt-dlp binary must be available in PATH