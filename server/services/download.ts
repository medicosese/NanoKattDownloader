import type { Response } from "express";
import { getDownloadStatus } from "./ytdlp";

// Store SSE connections
const connections = new Map<string, Response[]>();

export function createDownloadStream(downloadId: string, res: Response) {
  // Add connection to the list
  if (!connections.has(downloadId)) {
    connections.set(downloadId, []);
  }
  connections.get(downloadId)!.push(res);
  
  // Send initial message
  res.write(`data: ${JSON.stringify({ 
    type: 'connected',
    downloadId,
    timestamp: Date.now()
  })}\n\n`);
  
  // Start progress monitoring
  const interval = setInterval(() => {
    const download = getDownloadStatus(downloadId);
    
    if (!download) {
      // Download not found, close connection
      clearInterval(interval);
      res.write(`data: ${JSON.stringify({ 
        type: 'error',
        message: 'Download not found',
        timestamp: Date.now()
      })}\n\n`);
      res.end();
      removeConnection(downloadId, res);
      return;
    }
    
    // Send progress update
    const progressData: any = {
      type: 'progress',
      downloadId,
      status: download.status,
      progress: download.progress || 0,
      downloaded_bytes: download.downloadedBytes || 0,
      total_bytes: download.totalBytes || 0,
      speed: download.speed || 0,
      eta: download.eta || null,
      timestamp: Date.now()
    };
    
    // Add filepath when completed
    if (download.status === 'completed') {
      progressData.filepath = download.filepath;
    }
    
    // Add error details if failed
    if (download.status === 'error' && download.error) {
      progressData.error = download.error;
    }
    
    res.write(`data: ${JSON.stringify(progressData)}\n\n`);
    
    // Close connection if download is finished
    if (download.status === 'completed' || download.status === 'error' || download.status === 'cancelled') {
      clearInterval(interval);
      setTimeout(() => {
        res.end();
        removeConnection(downloadId, res);
      }, 1000); // Give client time to receive final message
    }
  }, 1000); // Update every second
  
  // Handle client disconnect
  res.on('close', () => {
    clearInterval(interval);
    removeConnection(downloadId, res);
  });
}

function removeConnection(downloadId: string, res: Response) {
  const connectionList = connections.get(downloadId);
  if (connectionList) {
    const index = connectionList.indexOf(res);
    if (index !== -1) {
      connectionList.splice(index, 1);
    }
    
    // Remove empty connection lists
    if (connectionList.length === 0) {
      connections.delete(downloadId);
    }
  }
}

// Broadcast message to all connections for a download
export function broadcastToDownload(downloadId: string, message: any) {
  const connectionList = connections.get(downloadId);
  if (connectionList) {
    const data = `data: ${JSON.stringify(message)}\n\n`;
    connectionList.forEach(res => {
      try {
        res.write(data);
      } catch (error) {
        console.error('Error broadcasting to client:', error);
      }
    });
  }
}

// Clean up connections when download is removed
export function cleanupDownloadConnections(downloadId: string) {
  const connectionList = connections.get(downloadId);
  if (connectionList) {
    connectionList.forEach(res => {
      try {
        res.end();
      } catch (error) {
        console.error('Error closing connection:', error);
      }
    });
    connections.delete(downloadId);
  }
}
