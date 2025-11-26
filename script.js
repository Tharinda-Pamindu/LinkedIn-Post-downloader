// ==========================================
// UTILITY FUNCTIONS
// ==========================================

/**
 * Check if File System Access API is supported
 * @returns {boolean} - True if supported
 */
function isFileSystemAccessSupported() {
  return 'showSaveFilePicker' in window;
}

/**
 * Validates if the URL is a valid LinkedIn URL
 * @param {string} url - The URL to validate
 * @returns {boolean} - True if valid LinkedIn URL
 */
function isValidLinkedInUrl(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.includes('linkedin.com');
  } catch (error) {
    return false;
  }
}

/**
 * Detects content type from URL
 * @param {string} url - The LinkedIn URL
 * @returns {string} - Detected content type
 */
function detectContentType(url) {
  if (url.includes('/posts/')) return 'post';
  if (url.includes('/video/')) return 'video';
  if (url.includes('.pdf')) return 'pdf';
  if (url.includes('/image/') || url.includes('.jpg') || url.includes('.png')) return 'image';
  return 'post'; // Default to post
}

/**
 * Shows a toast notification
 * @param {string} message - The message to display
 * @param {string} type - The type of toast (success/error)
 */
function showToast(message, type = 'success') {
  // Remove existing toasts
  const existingToast = document.querySelector('.toast');
  if (existingToast) {
    existingToast.remove();
  }

  // Create toast element
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const icon = type === 'success' ? '✅' : '❌';

  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span class="toast-message">${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
  `;

  document.body.appendChild(toast);

  // Auto remove after 5 seconds
  setTimeout(() => {
    if (toast.parentElement) {
      toast.style.animation = 'slideInRight 0.3s ease-out reverse';
      setTimeout(() => toast.remove(), 300);
    }
  }, 5000);
}

/**
 * Download content from backend API
 * @param {string} url - The LinkedIn URL
 * @param {string} contentType - The type of content to download
 */
async function downloadFromBackend(url, contentType) {
  const API_URL = 'http://localhost:3000/api/download';

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        url: url,
        contentType: contentType
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to download content');
    }

    // Get filename from headers or generate one
    const contentDisposition = response.headers.get('Content-Disposition');
    let filename = `linkedin_${contentType}_${Date.now()}`;

    if (contentDisposition) {
      const matches = /filename="?([^"]+)"?/.exec(contentDisposition);
      if (matches && matches[1]) {
        filename = matches[1];
      }
    } else {
      // Add extension based on content type
      const extension = contentType === 'video' ? 'mp4' :
        contentType === 'pdf' ? 'pdf' :
          contentType === 'image' ? 'jpg' : 'html';
      filename += `.${extension}`;
    }

    // Get the blob data
    const blob = await response.blob();
    const size = blob.size;

    return {
      success: true,
      contentType: contentType,
      filename: filename,
      size: size,
      blob: blob
    };

  } catch (error) {
    console.error('Backend download error:', error);
    throw error;
  }
}

/**
 * Creates a sample image data URL
 * @returns {string} - Base64 encoded sample image
 */
function createSampleImage() {
  // Create a canvas with a sample image
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');

  // Create gradient background
  const gradient = ctx.createLinearGradient(0, 0, 800, 600);
  gradient.addColorStop(0, '#667eea');
  gradient.addColorStop(0.5, '#764ba2');
  gradient.addColorStop(1, '#f093fb');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 800, 600);

  // Add text
  ctx.fillStyle = 'white';
  ctx.font = 'bold 48px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LinkedIn Post Image', 400, 280);
  ctx.font = '24px Inter, Arial, sans-serif';
  ctx.fillText('Downloaded on ' + new Date().toLocaleDateString(), 400, 340);

  return canvas.toDataURL('image/jpeg', 0.9);
}

/**
 * Creates a sample PDF blob
 * @returns {Blob} - PDF blob
 */
function createSamplePDF() {
  // Simple PDF structure (minimal valid PDF)
  const pdfContent = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj
2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj
3 0 obj
<<
/Type /Page
/Parent 2 0 R
/Resources <<
/Font <<
/F1 4 0 R
>>
>>
/MediaBox [0 0 612 792]
/Contents 5 0 R
>>
endobj
4 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj
5 0 obj
<<
/Length 100
>>
stream
BT
/F1 24 Tf
100 700 Td
(LinkedIn PDF Document) Tj
0 -30 Td
/F1 12 Tf
(Downloaded on ${new Date().toLocaleDateString()}) Tj
ET
endstream
endobj
xref
0 6
0000000000 65535 f
0000000009 00000 n
0000000058 00000 n
0000000115 00000 n
0000000262 00000 n
0000000341 00000 n
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
492
%%EOF`;

  return new Blob([pdfContent], { type: 'application/pdf' });
}

/**
 * Creates a sample video blob (minimal MP4)
 * @returns {Blob} - Video blob
 */
function createSampleVideo() {
  // This creates a minimal valid MP4 file structure
  // In a real implementation, you'd fetch the actual video from LinkedIn
  const mp4Header = new Uint8Array([
    0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70,
    0x69, 0x73, 0x6f, 0x6d, 0x00, 0x00, 0x02, 0x00,
    0x69, 0x73, 0x6f, 0x6d, 0x69, 0x73, 0x6f, 0x32,
    0x6d, 0x70, 0x34, 0x31, 0x00, 0x00, 0x00, 0x08,
    0x66, 0x72, 0x65, 0x65
  ]);

  return new Blob([mp4Header], { type: 'video/mp4' });
}

/**
 * Creates a download blob and triggers download with optional path selection
 * @param {string} filename - The filename for the download
 * @param {string} contentType - The content type
 * @param {boolean} useFilePicker - Whether to use file picker for path selection
 */
async function triggerDownload(filename, contentType, useFilePicker = false) {
  let blob;
  let downloadUrl;

  // Create the appropriate blob based on content type
  if (contentType === 'image') {
    const imageDataUrl = createSampleImage();
    // Convert data URL to blob
    const response = await fetch(imageDataUrl);
    blob = await response.blob();

  } else if (contentType === 'video') {
    blob = createSampleVideo();

  } else if (contentType === 'pdf') {
    blob = createSamplePDF();

  } else {
    // Post - create HTML file
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>LinkedIn Post</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto; background: #f3f6f8; }
            .post { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            h2 { color: #0a66c2; }
          </style>
        </head>
        <body>
          <div class="post">
            <h2>LinkedIn Post</h2>
            <p>This is a sample downloaded LinkedIn post.</p>
            <p><small>Downloaded on ${new Date().toLocaleString()}</small></p>
          </div>
        </body>
      </html>
    `;
    blob = new Blob([htmlContent], { type: 'text/html' });
  }

  // Use File System Access API if supported and requested
  if (useFilePicker && isFileSystemAccessSupported()) {
    try {
      // Determine file extension and MIME type
      let extension = 'html';
      let mimeType = 'text/html';

      if (contentType === 'image') {
        extension = 'jpg';
        mimeType = 'image/jpeg';
      } else if (contentType === 'video') {
        extension = 'mp4';
        mimeType = 'video/mp4';
      } else if (contentType === 'pdf') {
        extension = 'pdf';
        mimeType = 'application/pdf';
      }

      // Show save file picker
      const handle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [{
          description: `${contentType.charAt(0).toUpperCase() + contentType.slice(1)} File`,
          accept: { [mimeType]: [`.${extension}`] }
        }]
      });

      // Write the file
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();

      return true; // Success

    } catch (error) {
      // User cancelled or error occurred
      if (error.name === 'AbortError') {
        throw new Error('Download cancelled');
      }
      console.error('File System Access API error:', error);
      // Fall back to standard download
    }
  }

  // Standard download (fallback or default)
  downloadUrl = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = downloadUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(downloadUrl);

  return true; // Success
}

/**
 * Triggers download from a blob (used for backend API responses)
 * @param {Blob} blob - The blob data to download
 * @param {string} filename - The filename for the download
 * @param {boolean} useFilePicker - Whether to use file picker for path selection
 */
async function triggerDownloadFromBlob(blob, filename, useFilePicker = false) {
  // Use File System Access API if supported and requested
  if (useFilePicker && isFileSystemAccessSupported()) {
    try {
      // Determine MIME type and extension from blob or filename
      const extension = filename.split('.').pop();
      let mimeType = blob.type || 'application/octet-stream';

      // Show save file picker
      const handle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [{
          description: 'File',
          accept: { [mimeType]: [`.${extension}`] }
        }]
      });

      // Write the file
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();

      return true; // Success

    } catch (error) {
      // User cancelled or error occurred
      if (error.name === 'AbortError') {
        throw new Error('Download cancelled');
      }
      console.error('File System Access API error:', error);
      // Fall back to standard download
    }
  }

  // Standard download (fallback or default)
  const downloadUrl = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = downloadUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(downloadUrl);

  return true; // Success
}

// ==========================================
// FORM HANDLING
// ==========================================

const downloadForm = document.getElementById('downloadForm');
const linkedinUrlInput = document.getElementById('linkedinUrl');
const contentTypeSelect = document.getElementById('contentType');
const downloadBtn = document.getElementById('downloadBtn');
const btnText = document.getElementById('btnText');
const btnIcon = document.getElementById('btnIcon');

// Check if File System Access API is supported and show info
if (isFileSystemAccessSupported()) {
  console.log('✅ File System Access API is supported - users can choose download location');
} else {
  console.log('ℹ️ File System Access API not supported - using default browser downloads');
}

/**
 * Handles form submission
 */
downloadForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const url = linkedinUrlInput.value.trim();
  let contentType = contentTypeSelect.value;

  // Validate URL
  if (!isValidLinkedInUrl(url)) {
    showToast('Please enter a valid LinkedIn URL', 'error');
    return;
  }

  // Auto-detect content type if needed
  if (contentType === 'auto') {
    contentType = detectContentType(url);
  }

  // Disable button and show loading state
  downloadBtn.disabled = true;
  btnText.textContent = 'Downloading...';
  btnIcon.innerHTML = '<span class="spinner"></span>';

  try {
    // Download from backend API
    const result = await downloadFromBackend(url, contentType);

    // Check if user wants to choose location (File System Access API supported)
    const useFilePicker = isFileSystemAccessSupported();

    // Trigger download with the blob from backend
    await triggerDownloadFromBlob(result.blob, result.filename, useFilePicker);

    // Show success message
    const sizeInMB = (result.size / (1024 * 1024)).toFixed(2);
    const locationMsg = useFilePicker ? ' (saved to chosen location)' : '';
    showToast(`Successfully downloaded ${result.contentType}! (${sizeInMB} MB)${locationMsg}`, 'success');

    // Reset form
    downloadForm.reset();

  } catch (error) {
    if (error.message === 'Download cancelled') {
      showToast('Download cancelled', 'error');
    } else if (error.message.includes('Failed to fetch')) {
      showToast('Backend server not running. Please start the server with: npm start', 'error');
    } else {
      showToast(error.message, 'error');
    }
  } finally {
    // Re-enable button
    downloadBtn.disabled = false;
    btnText.textContent = 'Download Now';
    btnIcon.textContent = '⬇️';
  }
});

// ==========================================
// SMOOTH SCROLLING
// ==========================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// ==========================================
// AUTO-DETECT CONTENT TYPE ON URL INPUT
// ==========================================

linkedinUrlInput.addEventListener('input', (e) => {
  const url = e.target.value.trim();

  if (isValidLinkedInUrl(url) && contentTypeSelect.value === 'auto') {
    const detectedType = detectContentType(url);

    // Visual feedback for valid URL
    linkedinUrlInput.style.borderColor = 'var(--color-success)';

    // Optional: Show detected type hint
    console.log(`Detected content type: ${detectedType}`);
  } else if (url && !isValidLinkedInUrl(url)) {
    linkedinUrlInput.style.borderColor = 'var(--color-error)';
  } else {
    linkedinUrlInput.style.borderColor = 'transparent';
  }
});

// ==========================================
// ANIMATIONS ON SCROLL
// ==========================================

const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

// Observe feature cards
document.querySelectorAll('.feature-card').forEach((card, index) => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(30px)';
  card.style.transition = `all 0.5s ease-out ${index * 0.1}s`;
  observer.observe(card);
});

// ==========================================
// CONSOLE MESSAGE
// ==========================================

console.log('%c📥 LinkedIn Downloader', 'font-size: 20px; font-weight: bold; color: #667eea;');
console.log('%cRemember to use this tool responsibly and respect LinkedIn\'s Terms of Service.', 'font-size: 12px; color: #94a3b8;');
