
const fs = require('fs').promises;
const path = require('path');
const sharp = require('sharp');
const ffmpeg = require('fluent-ffmpeg');

class FileHandler {
  static UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
  static MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
  static ALLOWED_IMAGE_TYPES = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
  static ALLOWED_VIDEO_TYPES = ['mp4', 'avi', 'mov', 'wmv', 'flv'];
  static ALLOWED_AUDIO_TYPES = ['mp3', 'wav', 'ogg', 'aac', 'm4a'];
  static ALLOWED_DOCUMENT_TYPES = ['pdf', 'doc', 'docx', 'txt', 'rtf'];

  // Create upload directory if it doesn't exist
  static async ensureUploadDir() {
    try {
      await fs.access(this.UPLOAD_DIR);
    } catch {
      await fs.mkdir(this.UPLOAD_DIR, { recursive: true });
    }
  }

  // Generate unique filename
  static generateFileName(originalName) {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2);
    const extension = path.extname(originalName);
    return `${timestamp}_${random}${extension}`;
  }

  // Get file type from extension
  static getFileType(filename) {
    const ext = path.extname(filename).toLowerCase().slice(1);
    
    if (this.ALLOWED_IMAGE_TYPES.includes(ext)) return 'image';
    if (this.ALLOWED_VIDEO_TYPES.includes(ext)) return 'video';
    if (this.ALLOWED_AUDIO_TYPES.includes(ext)) return 'audio';
    if (this.ALLOWED_DOCUMENT_TYPES.includes(ext)) return 'document';
    
    return 'file';
  }

  // Validate file
  static validateFile(file) {
    const errors = [];
    
    if (file.size > this.MAX_FILE_SIZE) {
      errors.push('File size exceeds maximum limit (50MB)');
    }

    const fileType = this.getFileType(file.originalname);
    if (fileType === 'file') {
      const ext = path.extname(file.originalname).toLowerCase().slice(1);
      const allAllowed = [
        ...this.ALLOWED_IMAGE_TYPES,
        ...this.ALLOWED_VIDEO_TYPES,
        ...this.ALLOWED_AUDIO_TYPES,
        ...this.ALLOWED_DOCUMENT_TYPES
      ];
      
      if (!allAllowed.includes(ext)) {
        errors.push('File type not allowed');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      fileType
    };
  }

  // Process image (resize, compress)
  static async processImage(inputPath, outputPath, options = {}) {
    const {
      width = 800,
      height = 600,
      quality = 80,
      format = 'jpeg'
    } = options;

    try {
      await sharp(inputPath)
        .resize(width, height, { 
          fit: 'inside',
          withoutEnlargement: true 
        })
        .jpeg({ quality })
        .toFile(outputPath);

      return outputPath;
    } catch (error) {
      throw new Error(`Image processing failed: ${error.message}`);
    }
  }

  // Generate video thumbnail
  static async generateVideoThumbnail(videoPath, thumbnailPath) {
    return new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .screenshots({
          count: 1,
          folder: path.dirname(thumbnailPath),
          filename: path.basename(thumbnailPath),
          timemarks: ['50%']
        })
        .on('end', () => resolve(thumbnailPath))
        .on('error', reject);
    });
  }

  // Get file metadata
  static async getFileMetadata(filePath) {
    try {
      const stats = await fs.stat(filePath);
      const fileType = this.getFileType(filePath);
      
      const metadata = {
        size: stats.size,
        createdAt: stats.birthtime,
        modifiedAt: stats.mtime,
        type: fileType
      };

      // Get additional metadata for images
      if (fileType === 'image') {
        try {
          const imageMetadata = await sharp(filePath).metadata();
          metadata.width = imageMetadata.width;
          metadata.height = imageMetadata.height;
          metadata.format = imageMetadata.format;
        } catch (error) {
          console.warn('Could not get image metadata:', error.message);
        }
      }

      return metadata;
    } catch (error) {
      throw new Error(`Failed to get file metadata: ${error.message}`);
    }
  }

  // Delete file
  static async deleteFile(filePath) {
    try {
      await fs.unlink(filePath);
      return true;
    } catch (error) {
      console.warn(`Failed to delete file ${filePath}:`, error.message);
      return false;
    }
  }

  // Clean up old files (run as cron job)
  static async cleanupOldFiles(daysOld = 30) {
    try {
      const files = await fs.readdir(this.UPLOAD_DIR);
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);

      for (const file of files) {
        const filePath = path.join(this.UPLOAD_DIR, file);
        const stats = await fs.stat(filePath);
        
        if (stats.mtime < cutoffDate) {
          await this.deleteFile(filePath);
        }
      }
    } catch (error) {
      console.error('Cleanup failed:', error.message);
    }
  }
}

module.exports = FileHandler;