import React, { useState, useRef } from 'react';
import { 
  PhotoIcon, 
  VideoCameraIcon, 
  XMarkIcon,
  CloudArrowUpIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const LocalMediaUpload = ({ 
  onMediaChange, 
  maxFiles = 10, 
  maxFileSize = 10 * 1024 * 1024, // 10MB in bytes
  acceptedTypes = ['image/*', 'video/*'],
  existingMedia = []
}) => {
  const [localFiles, setLocalFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [errors, setErrors] = useState([]);
  const fileInputRef = useRef(null);

  const validateFile = (file) => {
    const errors = [];
    
    // Check file size
    if (file.size > maxFileSize) {
      errors.push(`${file.name} is too large. Maximum size is ${(maxFileSize / (1024 * 1024)).toFixed(0)}MB`);
    }
    
    // Check file type
    const isValidType = acceptedTypes.some(type => {
      if (type.endsWith('/*')) {
        return file.type.startsWith(type.replace('/*', '/'));
      }
      return file.type === type;
    });
    
    if (!isValidType) {
      errors.push(`${file.name} is not a supported file type`);
    }
    
    return errors;
  };

  const handleFileSelect = (files) => {
    const fileArray = Array.from(files);
    const newErrors = [];
    const validFiles = [];
    
    // Check total file count
    const totalFiles = localFiles.length + existingMedia.length + fileArray.length;
    if (totalFiles > maxFiles) {
      newErrors.push(`Maximum ${maxFiles} files allowed. You have ${localFiles.length + existingMedia.length} files and trying to add ${fileArray.length} more.`);
      setErrors(newErrors);
      return;
    }
    
    // Validate each file
    fileArray.forEach(file => {
      const fileErrors = validateFile(file);
      if (fileErrors.length === 0) {
        validFiles.push(file);
      } else {
        newErrors.push(...fileErrors);
      }
    });
    
    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }
    
    // Add valid files to local state
    const newLocalFiles = validFiles.map(file => ({
      id: Date.now() + Math.random(),
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      preview: URL.createObjectURL(file),
      isNew: true
    }));
    
    setLocalFiles(prev => [...prev, ...newLocalFiles]);
    setErrors([]);
    
    // Notify parent component
    onMediaChange([...existingMedia, ...newLocalFiles]);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files);
    }
  };

  const removeFile = (fileId) => {
    const fileToRemove = localFiles.find(f => f.id === fileId);
    if (fileToRemove) {
      // Revoke object URL to free memory
      URL.revokeObjectURL(fileToRemove.preview);
    }
    
    const updatedFiles = localFiles.filter(f => f.id !== fileId);
    setLocalFiles(updatedFiles);
    
    // Notify parent component
    onMediaChange([...existingMedia, ...updatedFiles]);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type) => {
    if (type.startsWith('image/')) {
      return <PhotoIcon className="h-5 w-5 text-blue-500" />;
    } else if (type.startsWith('video/')) {
      return <VideoCameraIcon className="h-5 w-5 text-purple-500" />;
    }
    return <CloudArrowUpIcon className="h-5 w-5 text-gray-500" />;
  };

  const allMedia = [...existingMedia, ...localFiles];

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          dragActive
            ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20'
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
        } ${allMedia.length >= maxFiles ? 'opacity-50 pointer-events-none' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={acceptedTypes.join(',')}
          onChange={handleFileInput}
          className="hidden"
          disabled={allMedia.length >= maxFiles}
        />
        
        <div className="space-y-2">
          <div className="text-4xl">📁</div>
          <div className="text-lg font-medium text-gray-900 dark:text-gray-100">
            {allMedia.length >= maxFiles 
              ? 'Maximum files reached' 
              : (dragActive ? 'Drop files here' : 'Select Media Files')
            }
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {allMedia.length >= maxFiles 
              ? `You have reached the maximum of ${maxFiles} files`
              : 'Drag and drop files here, or click to select'
            }
          </div>
          <div className="text-xs text-gray-400 dark:text-gray-500">
            Supports images and videos up to {(maxFileSize / (1024 * 1024)).toFixed(0)}MB each. Max {maxFiles} files.
          </div>
        </div>

        {allMedia.length < maxFiles && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Choose Files
          </button>
        )}
      </div>

      {/* Error Messages */}
      {errors.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-start">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-400 mt-0.5 mr-2 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
                File Upload Errors
              </h3>
              <ul className="mt-2 text-sm text-red-700 dark:text-red-300 list-disc list-inside">
                {errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* File Preview */}
      {allMedia.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
              Selected Files ({allMedia.length}/{maxFiles})
            </h3>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Files will be uploaded when you save the property
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {allMedia.map((media, index) => (
              <div key={media.id || index} className="relative group">
                <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
                  {media.preview || media.url ? (
                    <img
                      src={media.preview || media.url}
                      alt={media.name || 'Media preview'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      {getFileIcon(media.type)}
                    </div>
                  )}
                </div>
                
                {/* File Info */}
                <div className="mt-2 space-y-1">
                  <div className="text-xs font-medium text-gray-900 dark:text-gray-100 truncate">
                    {media.name || media.originalName || 'Unknown file'}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {formatFileSize(media.size || 0)}
                  </div>
                  {media.isNew && (
                    <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                      New file
                    </div>
                  )}
                </div>
                
                {/* Remove Button */}
                <button
                  type="button"
                  onClick={() => removeFile(media.id)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <XMarkIcon className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LocalMediaUpload;
