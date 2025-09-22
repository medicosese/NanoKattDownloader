import { spawn } from "child_process";
import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import type { VideoQuality, DownloadRequest } from "../../shared/schema";

// Global map to track active downloads
const activeDownloads = new Map<string, any>();

export async function getVideoQualities(url: string): Promise<VideoQuality[]> {
  return new Promise((resolve, reject) => {
    const ytdlp = spawn('yt-dlp', ['--list-formats', '--dump-json', url]);
    
    let stdout = '';
    let stderr = '';
    
    ytdlp.stdout.on('data', (data) => {
      stdout += data.toString();
    });
    
    ytdlp.stderr.on('data', (data) => {
      stderr += data.toString();
    });
    
    ytdlp.on('close', (code) => {
      if (code !== 0) {
        console.error('yt-dlp error:', stderr);
        // Return fallback qualities instead of rejecting
        resolve([
          { format_id: 'best', ext: 'mp4', resolution: 'best', filesize: null },
          { format_id: 'worst', ext: 'mp4', resolution: 'worst', filesize: null }
        ]);
        return;
      }
      
      try {
        const qualities: VideoQuality[] = [];
        const lines = stdout.split('\n').filter(line => line.trim());
        
        for (const line of lines) {
          try {
            const data = JSON.parse(line);
            
            if (data.formats && Array.isArray(data.formats)) {
              for (const format of data.formats) {
                // Skip audio-only formats for video quality list
                if (!format.vcodec || format.vcodec === 'none') continue;
                
                qualities.push({
                  format_id: format.format_id,
                  ext: format.ext || 'mp4',
                  resolution: format.resolution || `${format.width}x${format.height}` || format.format_note || format.format_id,
                  filesize: format.filesize || null
                });
              }
            }
          } catch (parseError) {
            // Skip non-JSON lines
            continue;
          }
        }
        
        // Add common fallback qualities if none found
        if (qualities.length === 0) {
          qualities.push(
            { format_id: 'best[height<=1080]', ext: 'mp4', resolution: '1080p', filesize: null },
            { format_id: 'best[height<=720]', ext: 'mp4', resolution: '720p', filesize: null },
            { format_id: 'best[height<=480]', ext: 'mp4', resolution: '480p', filesize: null },
            { format_id: 'best', ext: 'mp4', resolution: 'best', filesize: null }
          );
        }
        
        // Sort by quality (prefer higher resolutions)
        qualities.sort((a, b) => {
          const aHeight = parseInt(a.resolution?.match(/(\d+)p?$/)?.[1] || '0');
          const bHeight = parseInt(b.resolution?.match(/(\d+)p?$/)?.[1] || '0');
          return bHeight - aHeight;
        });
        
        resolve(qualities);
      } catch (error) {
        console.error('Failed to parse yt-dlp output:', error);
        resolve([
          { format_id: 'best', ext: 'mp4', resolution: 'best', filesize: null }
        ]);
      }
    });
    
    ytdlp.on('error', (error) => {
      console.error('yt-dlp spawn error:', error);
      resolve([
        { format_id: 'best', ext: 'mp4', resolution: 'best', filesize: null }
      ]);
    });
  });
}

export async function startDownload(request: DownloadRequest): Promise<string> {
  const downloadId = randomUUID();
  
  // Ensure downloads directory exists
  const downloadsDir = path.join(process.cwd(), 'downloads');
  try {
    await fs.mkdir(downloadsDir, { recursive: true });
  } catch (error) {
    // Directory might already exist
  }
  
  // Determine output format and filename
  let outputTemplate: string;
  let formatSelector: string;
  
  if (request.type === 'audio') {
    outputTemplate = path.join(downloadsDir, `${downloadId}_%(title)s.%(ext)s`);
    formatSelector = request.quality === 'bestaudio' ? 'bestaudio' : `bestaudio[abr<=${request.quality.replace(/kbps|k/, '')}]`;
  } else {
    outputTemplate = path.join(downloadsDir, `${downloadId}_%(title)s.%(ext)s`);
    formatSelector = request.quality;
  }
  
  const ytdlpArgs = [
    '--format', formatSelector,
    '--output', outputTemplate,
    '--newline',  // Progress updates on new lines
    '--no-playlist'
  ];
  
  // Add audio extraction for audio downloads
  if (request.type === 'audio') {
    ytdlpArgs.push('--extract-audio', '--audio-format', 'mp3');
  }
  
  ytdlpArgs.push(request.url);
  
  console.log('Starting yt-dlp with args:', ytdlpArgs);
  
  const ytdlp = spawn('yt-dlp', ytdlpArgs);
  
  activeDownloads.set(downloadId, {
    process: ytdlp,
    request,
    status: 'downloading',
    progress: 0,
    downloadedBytes: 0,
    totalBytes: 0,
    speed: 0,
    eta: null,
    startTime: Date.now()
  });
  
  ytdlp.stdout.on('data', (data) => {
    const output = data.toString();
    console.log(`yt-dlp output [${downloadId}]:`, output);
    
    // Parse progress from yt-dlp output
    parseProgress(downloadId, output);
  });
  
  ytdlp.stderr.on('data', (data) => {
    const error = data.toString();
    console.error(`yt-dlp error [${downloadId}]:`, error);
    
    const download = activeDownloads.get(downloadId);
    if (download) {
      download.status = 'error';
      download.error = error;
    }
  });
  
  ytdlp.on('close', (code) => {
    const download = activeDownloads.get(downloadId);
    if (download) {
      if (code === 0) {
        download.status = 'completed';
        download.progress = 100;
        console.log(`Download completed [${downloadId}]`);
      } else {
        download.status = 'error';
        console.error(`Download failed [${downloadId}] with code:`, code);
      }
    }
  });
  
  ytdlp.on('error', (error) => {
    console.error(`yt-dlp spawn error [${downloadId}]:`, error);
    const download = activeDownloads.get(downloadId);
    if (download) {
      download.status = 'error';
      download.error = error.message;
    }
  });
  
  return downloadId;
}

export async function cancelDownload(downloadId: string): Promise<void> {
  const download = activeDownloads.get(downloadId);
  if (download && download.process) {
    download.process.kill('SIGTERM');
    download.status = 'cancelled';
    activeDownloads.delete(downloadId);
  }
}

export function getDownloadStatus(downloadId: string) {
  return activeDownloads.get(downloadId);
}

export function getAllActiveDownloads() {
  return Array.from(activeDownloads.entries()).map(([id, download]) => ({
    id,
    ...download
  }));
}

function parseProgress(downloadId: string, output: string) {
  const download = activeDownloads.get(downloadId);
  if (!download) return;
  
  // Parse yt-dlp progress line format
  // Example: [download]  45.2% of 123.45MiB at 2.34MiB/s ETA 00:45
  const progressMatch = output.match(/\[download\]\s+(\d+\.?\d*)%\s+of\s+([\d.]+\w+)\s+at\s+([\d.]+\w+\/s)(?:\s+ETA\s+(\d+:\d+))?/);
  
  if (progressMatch) {
    const [, progressStr, totalSizeStr, speedStr, etaStr] = progressMatch;
    
    download.progress = parseFloat(progressStr);
    download.totalBytes = parseSizeString(totalSizeStr);
    download.downloadedBytes = (download.progress / 100) * download.totalBytes;
    download.speed = parseSizeString(speedStr.replace('/s', ''));
    
    if (etaStr) {
      const [minutes, seconds] = etaStr.split(':').map(Number);
      download.eta = minutes * 60 + seconds;
    }
    
    console.log(`Progress [${downloadId}]: ${download.progress}% (${speedStr})`);
  }
}

function parseSizeString(sizeStr: string): number {
  const match = sizeStr.match(/([\d.]+)(\w+)/);
  if (!match) return 0;
  
  const [, numberStr, unit] = match;
  const number = parseFloat(numberStr);
  
  switch (unit.toLowerCase()) {
    case 'b': return number;
    case 'kb': case 'kib': return number * 1024;
    case 'mb': case 'mib': return number * 1024 * 1024;
    case 'gb': case 'gib': return number * 1024 * 1024 * 1024;
    default: return number;
  }
}
