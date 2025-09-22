import type { Express } from "express";
import { createServer, type Server } from "http";
import { searchYouTubeWithGemini } from "./services/gemini";
import { getVideoQualities, startDownload, cancelDownload } from "./services/ytdlp";
import { createDownloadStream } from "./services/download";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Search endpoint with Gemini AI
  app.post('/api/search', async (req, res) => {
    try {
      const { query, offset = 0 } = req.body;
      
      if (!query?.trim()) {
        return res.status(400).json({ error: 'Query is required' });
      }

      const videos = await searchYouTubeWithGemini(query.trim(), offset);
      
      res.json({ 
        videos,
        query: query.trim(),
        offset 
      });
    } catch (error) {
      console.error('Search error:', error);
      res.status(500).json({ 
        error: 'Search failed. Please try again.',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Get video qualities endpoint
  app.post('/api/qualities', async (req, res) => {
    try {
      const { url } = req.body;
      
      if (!url?.trim()) {
        return res.status(400).json({ error: 'URL is required' });
      }

      const qualities = await getVideoQualities(url.trim());
      
      res.json({ 
        qualities,
        url: url.trim()
      });
    } catch (error) {
      console.error('Qualities error:', error);
      res.status(500).json({ 
        error: 'Failed to get video qualities',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Start download endpoint
  app.post('/api/download/start', async (req, res) => {
    try {
      const { url, type, quality, title, channel } = req.body;
      
      if (!url?.trim() || !type || !quality) {
        return res.status(400).json({ error: 'URL, type, and quality are required' });
      }

      const downloadId = await startDownload({
        url: url.trim(),
        type,
        quality,
        title: title || 'Unknown',
        channel: channel || 'Unknown'
      });
      
      res.json({ 
        downloadId,
        message: 'Download started'
      });
    } catch (error) {
      console.error('Download start error:', error);
      res.status(500).json({ 
        error: 'Failed to start download',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Cancel download endpoint
  app.post('/api/download/cancel/:id', async (req, res) => {
    try {
      const { id } = req.params;
      
      await cancelDownload(id);
      
      res.json({ message: 'Download cancelled' });
    } catch (error) {
      console.error('Download cancel error:', error);
      res.status(500).json({ 
        error: 'Failed to cancel download',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Download progress SSE endpoint
  app.get('/api/download/progress/:id', (req, res) => {
    const { id } = req.params;
    
    // Set up Server-Sent Events
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control'
    });

    createDownloadStream(id, res);

    req.on('close', () => {
      // Clean up when client disconnects
      res.end();
    });
  });

  // Get download history
  app.get('/api/download/history', async (req, res) => {
    try {
      const history = await storage.getDownloadHistory();
      res.json({ history });
    } catch (error) {
      console.error('History get error:', error);
      res.status(500).json({ 
        error: 'Failed to get download history',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Clear download history
  app.delete('/api/download/history', async (req, res) => {
    try {
      await storage.clearDownloadHistory();
      res.json({ message: 'History cleared' });
    } catch (error) {
      console.error('History clear error:', error);
      res.status(500).json({ 
        error: 'Failed to clear history',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Open file endpoint
  app.post('/api/downloads/open/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const historyItem = await storage.getDownloadHistoryItem(id);
      
      if (!historyItem) {
        return res.status(404).json({ error: 'Download not found' });
      }

      // Use system default to open file
      const { spawn } = require('child_process');
      const os = require('os');
      
      let command: string;
      let args: string[];
      
      if (os.platform() === 'darwin') {
        command = 'open';
        args = [historyItem.filePath];
      } else if (os.platform() === 'win32') {
        command = 'start';
        args = ['', historyItem.filePath];
      } else {
        command = 'xdg-open';
        args = [historyItem.filePath];
      }
      
      spawn(command, args, { detached: true, stdio: 'ignore' });
      
      res.json({ message: 'File opened' });
    } catch (error) {
      console.error('Open file error:', error);
      res.status(500).json({ 
        error: 'Failed to open file',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
