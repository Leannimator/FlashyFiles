# Flashy MP4 Encoding Server

This is a Node.js server that encodes frames into MP4 videos using FFmpeg. It's required for the Figma plugin to export MP4 files on desktop.

## Quick Deploy Options

### Option 1: Render.com (Recommended - Free Tier)

1. Go to https://render.com and sign up (free)
2. Click "New +" and select "Web Service"
3. Connect your GitHub account (you'll need to push this code to GitHub first)
4. Or use "Deploy from a Git repository" and paste your repo URL
5. Configure:
   - **Name**: flashy-mp4-server
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free
6. Add environment variable (optional):
   - Key: `PORT`
   - Value: `10000` (Render uses this by default)
7. Click "Create Web Service"
8. Wait for deployment (takes 2-5 minutes)
9. Copy your server URL (e.g., `https://flashy-mp4-server.onrender.com`)

**Important**: Render's free tier spins down after 15 minutes of inactivity. First request after idle will take 30-60 seconds to wake up.

### Option 2: Railway.app (Free $5 credit/month)

1. Go to https://railway.app and sign up
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Railway auto-detects Node.js and deploys
5. Click on your deployment → "Settings" → "Networking" → "Generate Domain"
6. Copy your server URL

### Option 3: Heroku (Free tier ended, but still popular)

1. Go to https://heroku.com and create account
2. Install Heroku CLI: https://devcenter.heroku.com/articles/heroku-cli
3. Run in terminal:
```bash
cd server
heroku create flashy-mp4-server
heroku buildpacks:add --index 1 https://github.com/jonathanong/heroku-buildpack-ffmpeg-latest.git
heroku buildpacks:add --index 2 heroku/nodejs
git init
git add .
git commit -m "Initial commit"
git push heroku main
```

### Option 4: Local Development (Testing Only)

1. Install Node.js from https://nodejs.org (v18 or later)
2. Install FFmpeg:
   - **Mac**: `brew install ffmpeg`
   - **Windows**: Download from https://ffmpeg.org/download.html
   - **Linux**: `sudo apt install ffmpeg`
3. Run in terminal:
```bash
cd server
npm install
npm start
```
4. Server runs on http://localhost:3000
5. **Note**: This only works while your computer is on. Not suitable for production.

## After Deployment

Once deployed, you'll have a URL like:
- `https://flashy-mp4-server.onrender.com`
- `https://flashy-mp4-server-production.up.railway.app`

**Next steps:**

1. Copy your server URL
2. Open your Figma plugin's `ui.html` file
3. Find the line that says `const SERVER_URL = 'YOUR_SERVER_URL_HERE';`
4. Replace it with your actual server URL
5. Update your Figma plugin

## Testing Your Server

Visit your server URL in a browser. You should see:
```json
{
  "status": "ok",
  "message": "Flashy MP4 Encoding Server",
  "version": "1.0.0"
}
```

## Cost & Limits

**Render.com (Free Tier):**
- ✅ Free forever
- ⚠️ Spins down after 15 min idle (30-60s wake time)
- ✅ 750 hours/month free
- ✅ Good for personal use

**Railway.app:**
- ✅ $5 free credit/month
- ⚠️ Charges after $5 used (~500-1000 videos/month)
- ✅ No spin-down time
- ✅ Better performance

## Troubleshooting

**"Cannot find FFmpeg"**
- Most platforms need FFmpeg buildpack added
- For Render: FFmpeg is included by default in Node.js environment
- For Railway: Add this to `Dockerfile` if needed

**"Request timeout"**
- Server might be spinning down (Render free tier)
- Wait 60 seconds and try again

**"File too large"**
- Current limit: 50MB per request
- Reduce frame count or frame size

## Security Notes

- Server accepts uploads from any origin (CORS enabled)
- For production, consider adding authentication
- Temporary files auto-delete after encoding
- Old temp files cleaned up every 30 minutes
