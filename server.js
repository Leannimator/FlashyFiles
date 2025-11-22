const express = require('express');
const cors = require('cors');
const multer = require('multer');
const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for Figma plugin
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

// Create temp directory if it doesn't exist
const tempDir = path.join(__dirname, 'temp');
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Flashy MP4 Encoding Server',
    version: '1.0.0'
  });
});

// MP4 encoding endpoint
app.post('/encode-mp4', upload.array('frames'), async (req, res) => {
  console.log('Received MP4 encoding request');
  console.log('Frames received:', req.files?.length);
  console.log('FPS:', req.body.fps);
  
  const sessionId = Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  const sessionDir = path.join(tempDir, sessionId);
  const outputPath = path.join(sessionDir, 'output.mp4');
  
  try {
    // Create session directory
    fs.mkdirSync(sessionDir, { recursive: true });
    
    // Get parameters
    const fps = parseInt(req.body.fps) || 8;
    const frames = req.files;
    
    if (!frames || frames.length === 0) {
      return res.status(400).json({ error: 'No frames provided' });
    }
    
    console.log(`Encoding ${frames.length} frames at ${fps} fps`);
    
    // Save frames to temp directory
    for (let i = 0; i < frames.length; i++) {
      const framePath = path.join(sessionDir, `frame${String(i).padStart(4, '0')}.png`);
      fs.writeFileSync(framePath, frames[i].buffer);
    }
    
    // Use FFmpeg to create MP4
    await new Promise((resolve, reject) => {
      ffmpeg()
        .input(path.join(sessionDir, 'frame%04d.png'))
        .inputFPS(fps)
        .videoCodec('libx264')
        .outputOptions([
          '-pix_fmt yuv420p',
          '-preset medium',
          '-crf 23',
          '-movflags +faststart'
        ])
        .output(outputPath)
        .on('start', (commandLine) => {
          console.log('FFmpeg command:', commandLine);
        })
        .on('progress', (progress) => {
          if (progress.percent) {
            console.log(`Encoding progress: ${Math.round(progress.percent)}%`);
          }
        })
        .on('end', () => {
          console.log('Encoding completed successfully');
          resolve();
        })
        .on('error', (err) => {
          console.error('FFmpeg error:', err);
          reject(err);
        })
        .run();
    });
    
    // Read the output file
    const mp4Buffer = fs.readFileSync(outputPath);
    console.log('MP4 size:', mp4Buffer.length, 'bytes');
    
    // Send MP4 file
    res.set({
      'Content-Type': 'video/mp4',
      'Content-Disposition': 'attachment; filename="animation.mp4"',
      'Content-Length': mp4Buffer.length
    });
    res.send(mp4Buffer);
    
    // Cleanup after sending
    setTimeout(() => {
      try {
        fs.rmSync(sessionDir, { recursive: true, force: true });
        console.log('Cleaned up session:', sessionId);
      } catch (err) {
        console.error('Cleanup error:', err);
      }
    }, 1000);
    
  } catch (error) {
    console.error('Encoding error:', error);
    
    // Cleanup on error
    try {
      if (fs.existsSync(sessionDir)) {
        fs.rmSync(sessionDir, { recursive: true, force: true });
      }
    } catch (err) {
      console.error('Cleanup error:', err);
    }
    
    res.status(500).json({ 
      error: 'Encoding failed', 
      message: error.message 
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: err.message 
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Flashy MP4 Server running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/`);
  console.log(`📹 Encode endpoint: http://localhost:${PORT}/encode-mp4`);
});

// Cleanup old temp files on startup
const cleanupTemp = () => {
  try {
    const files = fs.readdirSync(tempDir);
    files.forEach(file => {
      const filePath = path.join(tempDir, file);
      const stats = fs.statSync(filePath);
      const now = Date.now();
      const fileAge = now - stats.mtimeMs;
      
      // Delete files older than 1 hour
      if (fileAge > 60 * 60 * 1000) {
        fs.rmSync(filePath, { recursive: true, force: true });
        console.log('Cleaned up old temp file:', file);
      }
    });
  } catch (err) {
    console.error('Cleanup error:', err);
  }
};

cleanupTemp();
setInterval(cleanupTemp, 30 * 60 * 1000); // Run every 30 minutes
