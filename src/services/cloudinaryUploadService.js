import cloudinaryConfig from '../config/cloudinary';

class CloudinaryUploadService {
  constructor() {
    this.cloudName = cloudinaryConfig.cloudName;
    this.uploadPreset = 'rent_pg_media'; // You'll need to create this preset
    this.fallbackPreset = 'ml_default'; // Fallback preset that should exist
  }

  /**
   * Upload a single file to Cloudinary
   * @param {File} file - The file to upload
   * @param {string} folder - The folder to upload to
   * @param {Function} onProgress - Progress callback function
   * @returns {Promise<Object>} Upload result with URL and metadata
   */
  async uploadFile(file, folder = 'rent-pg-media', onProgress = null) {
    return new Promise((resolve, reject) => {
      this.attemptUpload(file, folder, this.uploadPreset, onProgress)
        .then(resolve)
        .catch(error => {
          console.warn('Primary upload preset failed, trying fallback:', error.message);
          this.attemptUpload(file, folder, this.fallbackPreset, onProgress)
            .then(resolve)
            .catch(fallbackError => {
              console.warn('Fallback preset failed, trying unsigned upload:', fallbackError.message);
              this.attemptUnsignedUpload(file, folder, onProgress)
                .then(resolve)
                .catch(unsignedError => {
                  console.error('All upload methods failed:', unsignedError.message);
                  reject(new Error(`Upload failed: ${unsignedError.message}. Please check your Cloudinary configuration.`));
                });
            });
        });
    });
  }

  async attemptUpload(file, folder, preset, onProgress) {
    return new Promise((resolve, reject) => {
      console.log(`🔍 [DEBUG] Attempting upload with preset: ${preset}`);
      console.log(`🔍 [DEBUG] File: ${file.name}, Size: ${file.size}, Type: ${file.type}`);
      
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', preset);
      formData.append('folder', folder);
      formData.append('public_id', `${folder}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}_${file.name.split('.')[0]}`);

      const xhr = new XMLHttpRequest();

      // Progress tracking
      if (onProgress) {
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const progress = Math.round((e.loaded / e.total) * 100);
            onProgress(progress);
          }
        });
      }

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve({
              publicId: response.public_id,
              url: response.secure_url,
              thumbnail: response.secure_url.replace('/upload/', '/upload/w_300,h_200,c_fill,q_auto/'),
              originalName: file.name,
              type: file.type,
              size: file.size,
              width: response.width,
              height: response.height,
              uploadedAt: new Date().toISOString()
            });
          } catch (parseError) {
            console.error('Failed to parse upload response:', parseError);
            reject(new Error('Failed to parse upload response'));
          }
        } else {
          try {
            const errorResponse = JSON.parse(xhr.responseText);
            console.error('Cloudinary upload error:', errorResponse);
            console.error('Full error response:', JSON.stringify(errorResponse, null, 2));
            reject(new Error(errorResponse.error?.message || `Upload failed with status ${xhr.status}`));
          } catch (parseError) {
            console.error('Failed to parse error response:', parseError);
            console.error('Raw response:', xhr.responseText);
            reject(new Error(`Upload failed with status ${xhr.status}. Please check your Cloudinary configuration.`));
          }
        }
      });

      xhr.addEventListener('error', () => {
        reject(new Error('Network error during upload'));
      });

      xhr.addEventListener('timeout', () => {
        reject(new Error('Upload timeout'));
      });

      // Set timeout to 5 minutes for large files
      xhr.timeout = 5 * 60 * 1000;

      xhr.open('POST', `https://api.cloudinary.com/v1_1/${this.cloudName}/upload`);
      xhr.send(formData);
    });
  }

  async attemptUnsignedUpload(file, folder, onProgress) {
    return new Promise((resolve, reject) => {
      console.log(`🔍 [DEBUG] Attempting unsigned upload`);
      console.log(`🔍 [DEBUG] File: ${file.name}, Size: ${file.size}, Type: ${file.type}`);
      
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);
      formData.append('public_id', `${folder}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}_${file.name.split('.')[0]}`);

      const xhr = new XMLHttpRequest();

      // Progress tracking
      if (onProgress) {
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const progress = Math.round((e.loaded / e.total) * 100);
            onProgress(progress);
          }
        });
      }

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve({
              publicId: response.public_id,
              url: response.secure_url,
              thumbnail: response.secure_url.replace('/upload/', '/upload/w_300,h_200,c_fill,q_auto/'),
              originalName: file.name,
              type: file.type,
              size: file.size,
              width: response.width,
              height: response.height,
              uploadedAt: new Date().toISOString()
            });
          } catch (parseError) {
            console.error('Failed to parse upload response:', parseError);
            reject(new Error('Failed to parse upload response'));
          }
        } else {
          try {
            const errorResponse = JSON.parse(xhr.responseText);
            console.error('Cloudinary upload error:', errorResponse);
            console.error('Full error response:', JSON.stringify(errorResponse, null, 2));
            reject(new Error(errorResponse.error?.message || `Upload failed with status ${xhr.status}`));
          } catch (parseError) {
            console.error('Failed to parse error response:', parseError);
            console.error('Raw response:', xhr.responseText);
            reject(new Error(`Upload failed with status ${xhr.status}. Please check your Cloudinary configuration.`));
          }
        }
      });

      xhr.addEventListener('error', () => {
        reject(new Error('Network error during upload'));
      });

      xhr.addEventListener('timeout', () => {
        reject(new Error('Upload timeout'));
      });

      // Set timeout to 5 minutes for large files
      xhr.timeout = 5 * 60 * 1000;

      xhr.open('POST', `https://api.cloudinary.com/v1_1/${this.cloudName}/upload`);
      xhr.send(formData);
    });
  }

  /**
   * Upload multiple files to Cloudinary with progress tracking
   * @param {Array} files - Array of files to upload
   * @param {string} folder - The folder to upload to
   * @param {Function} onProgress - Progress callback function (fileIndex, progress)
   * @returns {Promise<Array>} Array of upload results
   */
  async uploadFiles(files, folder = 'rent-pg-media', onProgress = null) {
    if (!files || files.length === 0) {
      return [];
    }

    const uploadPromises = files.map((file, index) => 
      this.uploadFile(file, folder, (progress) => {
        if (onProgress) {
          onProgress(index, progress);
        }
      })
    );

    try {
      const results = await Promise.all(uploadPromises);
      console.log(`Successfully uploaded ${results.length} files to Cloudinary`);
      return results;
    } catch (error) {
      console.error('Error uploading files to Cloudinary:', error);
      throw new Error(`Failed to upload files: ${error.message}`);
    }
  }

  /**
   * Upload only new files from a media array
   * @param {Array} mediaArray - Array containing both existing and new media
   * @param {string} folder - The folder to upload to
   * @param {Function} onProgress - Progress callback function
   * @returns {Promise<Array>} Updated media array with uploaded URLs
   */
  async uploadNewMedia(mediaArray, folder = 'rent-pg-media', onProgress = null) {
    if (!mediaArray || mediaArray.length === 0) {
      return [];
    }

    console.log(`🔍 [DEBUG] Processing ${mediaArray.length} media items`);

    // Separate new files from existing media
    const newFiles = mediaArray.filter(media => media.isNew && media.file);
    const existingMedia = mediaArray.filter(media => !media.isNew || (media.url && !media.isNew));

    console.log(`🔍 [DEBUG] Found ${newFiles.length} new files and ${existingMedia.length} existing media`);

    // If no new files, return existing media as-is
    if (newFiles.length === 0) {
      console.log(`🔍 [DEBUG] No new files to upload, returning existing media`);
      return existingMedia;
    }

    try {
      // Upload only new files
      console.log(`🔍 [DEBUG] Uploading ${newFiles.length} new files to Cloudinary`);
      const uploadResults = await this.uploadFiles(
        newFiles.map(media => media.file),
        folder,
        onProgress
      );

      console.log(`🔍 [DEBUG] Successfully uploaded ${uploadResults.length} files`);

      // Combine existing media with newly uploaded media
      const updatedMedia = [
        ...existingMedia,
        ...uploadResults.map((result, index) => ({
          // Only include safe properties from the original file object
          name: newFiles[index].name,
          size: newFiles[index].size,
          type: newFiles[index].type,
          // Include the upload result
          ...result,
          isNew: false
        }))
      ];

      console.log(`🔍 [DEBUG] Returning ${updatedMedia.length} total media items`);
      return updatedMedia;
    } catch (error) {
      console.error('Error uploading new media:', error);
      throw error;
    }
  }

  /**
   * Delete a file from Cloudinary
   * @param {string} publicId - The public ID of the file to delete
   * @returns {Promise<boolean>} Success status
   */
  async deleteFile(publicId) {
    try {
      const response = await fetch(`https://api.cloudinary.com/v1_1/${this.cloudName}/image/destroy`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          public_id: publicId,
          upload_preset: this.uploadPreset
        })
      });

      const result = await response.json();
      return result.result === 'ok';
    } catch (error) {
      console.error('Error deleting file from Cloudinary:', error);
      return false;
    }
  }

  /**
   * Get optimized image URL with transformations
   * @param {string} publicId - The public ID of the image
   * @param {Object} transformations - Cloudinary transformations
   * @returns {string} Optimized URL
   */
  getOptimizedUrl(publicId, transformations = {}) {
    const baseUrl = `https://res.cloudinary.com/${this.cloudName}/image/upload`;
    const transformString = Object.entries(transformations)
      .map(([key, value]) => `${key}_${value}`)
      .join(',');
    
    return `${baseUrl}/${transformString}/${publicId}`;
  }
}

// Create and export a singleton instance
const cloudinaryUploadService = new CloudinaryUploadService();
export default cloudinaryUploadService;
