import React from 'react';

const CloudinaryMediaPreview = ({ 
  media = [], 
  onRemove, 
  maxFiles = 10,
  showRemoveButton = true 
}) => {
  const getOptimizedUrl = (mediaItem, transformation = {}) => {
    if (mediaItem.url) {
      // Simple URL transformation for Cloudinary
      const baseUrl = mediaItem.url;
      if (baseUrl.includes('cloudinary.com')) {
        // Apply basic transformations if it's a cloudinary URL
        const parts = baseUrl.split('/upload/');
        if (parts.length === 2) {
          const transformations = 'w_300,h_200,c_fill,q_auto';
          return `${parts[0]}/upload/${transformations}/${parts[1]}`;
        }
      }
      return baseUrl;
    }
    return mediaItem.url;
  };

  const getFileTypeIcon = (type) => {
    if (type.startsWith('image/')) {
      return '🖼️';
    } else if (type.startsWith('video/')) {
      return '🎥';
    }
    return '📄';
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (media.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-gray-900">
          Uploaded Media ({media.length}/{maxFiles})
        </h4>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {media.map((item, index) => (
          <div key={index} className="relative group">
            <div className="aspect-w-16 aspect-h-9 bg-gray-100 rounded-lg overflow-hidden">
              {item.type.startsWith('image/') ? (
                <img
                  src={getOptimizedUrl(item)}
                  alt={item.originalName || `Media ${index + 1}`}
                  className="w-full h-24 object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : (
                <div className="w-full h-24 flex items-center justify-center bg-gray-200">
                  <div className="text-center">
                    <div className="text-2xl mb-1">{getFileTypeIcon(item.type)}</div>
                    <div className="text-xs text-gray-600">Video</div>
                  </div>
                </div>
              )}
              
              {/* Fallback for failed images */}
              <div 
                className="w-full h-24 items-center justify-center bg-gray-200 hidden"
              >
                <div className="text-center">
                  <div className="text-2xl mb-1">{getFileTypeIcon(item.type)}</div>
                  <div className="text-xs text-gray-600">Preview</div>
                </div>
              </div>
            </div>

            {/* File Info */}
            <div className="mt-2">
              <p className="text-xs text-gray-500 truncate">
                {item.originalName || `Media ${index + 1}`}
              </p>
              {item.size && (
                <p className="text-xs text-gray-400">
                  {formatFileSize(item.size)}
                </p>
              )}
              {item.width && item.height && (
                <p className="text-xs text-gray-400">
                  {item.width}×{item.height}
                </p>
              )}
            </div>

            {/* Remove Button */}
            {showRemoveButton && onRemove && (
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}

            {/* Cloudinary Badge */}
            <div className="absolute bottom-1 left-1 bg-blue-500 text-white text-xs px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
              Cloudinary
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CloudinaryMediaPreview;
