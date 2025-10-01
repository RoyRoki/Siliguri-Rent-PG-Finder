import React, { useState, useRef } from 'react';
import LocalMediaUpload from './LocalMediaUpload';

const CloudinaryUpload = ({ 
  onUpload, 
  onError, 
  maxFiles = 10, 
  acceptedTypes = ['image/*', 'video/*'],
  folder = 'rent-pg-media',
  existingMedia = []
}) => {
  const [localFiles, setLocalFiles] = useState([]);

  const handleMediaChange = (mediaArray) => {
    // Separate new files from existing media
    const newFiles = mediaArray.filter(media => media.isNew);
    const existing = mediaArray.filter(media => !media.isNew);
    
    setLocalFiles(newFiles);
    
    // Notify parent component with all media
    onUpload?.(mediaArray);
  };

  return (
    <LocalMediaUpload
      onMediaChange={handleMediaChange}
      maxFiles={maxFiles}
      maxFileSize={10 * 1024 * 1024} // 10MB limit
      acceptedTypes={acceptedTypes}
      existingMedia={existingMedia}
    />
  );
};

export default CloudinaryUpload;
