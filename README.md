# LinkedIn Content Downloader

A modern web application to download LinkedIn posts, images, videos, and PDFs with a beautiful UI and backend server.

## 🚀 Features

- ✅ Download LinkedIn posts as HTML files
- ✅ Download images in JPG format
- ✅ Download videos in MP4 format  
- ✅ Download PDFs
- ✅ Choose custom download location (Chrome/Edge)
- ✅ Modern, responsive UI with glassmorphism design
- ✅ Real-time URL validation
- ✅ Backend server for actual content fetching

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)

## 🛠️ Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

## 🎯 Usage

### Step 1: Start the Backend Server

```bash
npm start
```

The server will start on `http://localhost:3000`

### Step 2: Open the Website

Open your browser and go to:
```
http://localhost:3000
```

### Step 3: Download Content

1. Enter a LinkedIn URL (e.g., `https://www.linkedin.com/posts/example-123`)
2. Select the content type (Auto Detect, Post, Image, Video, or PDF)
3. Click "Download Now"
4. Choose where to save the file (Chrome/Edge) or it saves to Downloads folder
5. Done!

## 📁 Project Structure

```
post downloader/
├── index.html          # Frontend UI
├── styles.css          # Modern CSS with glassmorphism
├── script.js           # Frontend JavaScript
├── server.js           # Backend Express server
├── package.json        # Node.js dependencies
└── README.md           # This file
```

## 🔧 API Endpoints

### POST /api/download
Downloads LinkedIn content

**Request:**
```json
{
  "url": "https://www.linkedin.com/posts/...",
  "contentType": "image"
}
```

**Response:**
Binary file data with appropriate Content-Type header

### GET /api/health
Health check endpoint

**Response:**
```json
{
  "success": true,
  "message": "LinkedIn Downloader API is running",
  "timestamp": "2025-11-26T..."
}
```

## ⚙️ Configuration

The backend server runs on port 3000 by default. To change this, set the `PORT` environment variable:

```bash
PORT=5000 npm start
```

## 🌐 Browser Support

| Feature | Chrome/Edge | Firefox | Safari |
|---------|-------------|---------|--------|
| Basic Download | ✅ | ✅ | ✅ |
| Custom Save Location | ✅ | ❌ | ❌ |
| All Content Types | ✅ | ✅ | ✅ |

## ⚠️ Important Notes

### LinkedIn Terms of Service

**This tool is for educational purposes only.** Downloading LinkedIn content may violate LinkedIn's Terms of Service. Use responsibly and only for:
- Your own content
- Content you have permission to download
- Educational/demonstration purposes

### Limitations

- LinkedIn requires authentication for most content
- Some content may be protected or restricted
- Rate limiting may apply
- Videos and images may require additional processing

## 🐛 Troubleshooting

### "Backend server not running" error

Make sure the backend server is running:
```bash
npm start
```

### "Failed to fetch content" error

This can happen if:
- The LinkedIn URL is invalid
- The content is private/protected
- LinkedIn is blocking the request
- Network connection issues

### Downloads go to default folder

The custom save location feature only works in Chrome/Edge browsers. Other browsers will use the default Downloads folder.

## 🔄 Development

To run the server with auto-reload during development:

```bash
npm run dev
```

This uses `nodemon` to automatically restart the server when files change.

## 📝 License

MIT License - Feel free to use this project for learning and personal use.

## 🤝 Contributing

This is an educational project. Feel free to fork and modify for your own learning purposes.

---

**Made with ❤️ for learning purposes**
