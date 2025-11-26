const express = require('express');
const cors = require('cors');
const axios = require('axios');
const cheerio = require('cheerio');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Serve static files from current directory

// LinkedIn User Agent to mimic browser
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

/**
 * Extract LinkedIn content from URL
 * Note: This is a simplified version. Real LinkedIn scraping requires authentication
 * and may violate their Terms of Service. This is for educational purposes only.
 */
async function fetchLinkedInContent(url, contentType) {
    try {
        // Make request to LinkedIn
        const response = await axios.get(url, {
            headers: {
                'User-Agent': USER_AGENT,
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
                'Accept-Encoding': 'gzip, deflate, br',
                'Connection': 'keep-alive',
                'Upgrade-Insecure-Requests': '1'
            },
            timeout: 10000
        });

        const html = response.data;
        const $ = cheerio.load(html);

        let result = {
            success: false,
            contentType: contentType,
            data: null,
            url: null,
            filename: null
        };

        // Extract based on content type
        if (contentType === 'image') {
            // Look for images in the post
            const images = [];
            $('img').each((i, elem) => {
                const src = $(elem).attr('src');
                if (src && (src.includes('media') || src.includes('image'))) {
                    images.push(src);
                }
            });

            if (images.length > 0) {
                result.success = true;
                result.url = images[0]; // Get first image
                result.filename = `linkedin_image_${Date.now()}.jpg`;
            }

        } else if (contentType === 'video') {
            // Look for video elements
            const videos = [];
            $('video source, video').each((i, elem) => {
                const src = $(elem).attr('src') || $(elem).attr('data-src');
                if (src) {
                    videos.push(src);
                }
            });

            if (videos.length > 0) {
                result.success = true;
                result.url = videos[0];
                result.filename = `linkedin_video_${Date.now()}.mp4`;
            }

        } else if (contentType === 'pdf') {
            // Look for PDF links
            $('a').each((i, elem) => {
                const href = $(elem).attr('href');
                if (href && href.includes('.pdf')) {
                    result.success = true;
                    result.url = href;
                    result.filename = `linkedin_document_${Date.now()}.pdf`;
                }
            });

        } else {
            // Post content - extract text and create HTML
            const postText = $('.feed-shared-update-v2__description').text().trim() ||
                $('article').text().trim() ||
                $('main').text().trim();

            if (postText) {
                result.success = true;
                result.data = postText;
                result.filename = `linkedin_post_${Date.now()}.html`;
            }
        }

        return result;

    } catch (error) {
        console.error('Error fetching LinkedIn content:', error.message);
        throw new Error(`Failed to fetch content: ${error.message}`);
    }
}

/**
 * Download media from URL
 */
async function downloadMedia(mediaUrl) {
    try {
        const response = await axios.get(mediaUrl, {
            responseType: 'arraybuffer',
            headers: {
                'User-Agent': USER_AGENT
            },
            timeout: 30000
        });

        return response.data;
    } catch (error) {
        throw new Error(`Failed to download media: ${error.message}`);
    }
}

// API Routes

/**
 * GET / - Serve the main HTML page
 */
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

/**
 * POST /api/analyze - Analyze LinkedIn URL and detect content
 */
app.post('/api/analyze', async (req, res) => {
    try {
        const { url } = req.body;

        if (!url || !url.includes('linkedin.com')) {
            return res.status(400).json({
                success: false,
                error: 'Invalid LinkedIn URL'
            });
        }

        // Detect content type from URL
        let contentType = 'post';
        if (url.includes('/video/')) contentType = 'video';
        else if (url.includes('.pdf')) contentType = 'pdf';
        else if (url.includes('/image/')) contentType = 'image';

        res.json({
            success: true,
            contentType: contentType,
            url: url
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/download - Download LinkedIn content
 */
app.post('/api/download', async (req, res) => {
    try {
        const { url, contentType } = req.body;

        if (!url || !url.includes('linkedin.com')) {
            return res.status(400).json({
                success: false,
                error: 'Invalid LinkedIn URL'
            });
        }

        console.log(`Fetching ${contentType} from: ${url}`);

        // Fetch content from LinkedIn
        const result = await fetchLinkedInContent(url, contentType);

        if (!result.success) {
            return res.status(404).json({
                success: false,
                error: 'Content not found or could not be extracted'
            });
        }

        // If it's a media URL, download it
        if (result.url) {
            const mediaData = await downloadMedia(result.url);

            // Determine content type
            let mimeType = 'application/octet-stream';
            if (contentType === 'image') mimeType = 'image/jpeg';
            else if (contentType === 'video') mimeType = 'video/mp4';
            else if (contentType === 'pdf') mimeType = 'application/pdf';

            res.setHeader('Content-Type', mimeType);
            res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
            res.send(Buffer.from(mediaData));

        } else if (result.data) {
            // Post content - create HTML
            const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>LinkedIn Post</title>
            <meta charset="UTF-8">
            <style>
              body { 
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                padding: 40px; 
                max-width: 800px; 
                margin: 0 auto; 
                background: #f3f6f8;
                line-height: 1.6;
              }
              .post { 
                background: white; 
                padding: 40px; 
                border-radius: 12px; 
                box-shadow: 0 4px 20px rgba(0,0,0,0.1);
              }
              h2 { 
                color: #0a66c2; 
                margin-top: 0;
                font-size: 24px;
              }
              .content {
                color: #333;
                white-space: pre-wrap;
                font-size: 16px;
              }
              .meta {
                color: #666;
                font-size: 14px;
                margin-top: 30px;
                padding-top: 20px;
                border-top: 1px solid #e0e0e0;
              }
              .source {
                margin-top: 10px;
                word-break: break-all;
              }
            </style>
          </head>
          <body>
            <div class="post">
              <h2>📄 LinkedIn Post</h2>
              <div class="content">${result.data}</div>
              <div class="meta">
                <div>Downloaded on: ${new Date().toLocaleString()}</div>
                <div class="source">Source: ${url}</div>
              </div>
            </div>
          </body>
        </html>
      `;

            res.setHeader('Content-Type', 'text/html');
            res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
            res.send(htmlContent);
        }

    } catch (error) {
        console.error('Download error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'LinkedIn Downloader API is running',
        timestamp: new Date().toISOString()
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════╗
║   LinkedIn Downloader Server                   ║
╚════════════════════════════════════════════════╝

✅ Server running on: http://localhost:${PORT}
✅ API endpoint: http://localhost:${PORT}/api/download

📝 Note: LinkedIn scraping may violate their Terms of Service.
   This is for educational purposes only.

Press Ctrl+C to stop the server.
  `);
});

// Error handling
process.on('unhandledRejection', (error) => {
    console.error('Unhandled rejection:', error);
});
