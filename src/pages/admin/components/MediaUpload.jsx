import React from 'react';
import LocalMediaUpload from '../../../components/ui/LocalMediaUpload';

const MediaUpload = ({ media = [], onChange, maxFiles = 10 }) => {
  const handleMediaChange = (mediaArray) => {
    onChange(mediaArray);
  };

  return (
    <LocalMediaUpload
      onMediaChange={handleMediaChange}
      maxFiles={maxFiles}
      maxFileSize={10 * 1024 * 1024} // 10MB limit
      acceptedTypes={['image/*', 'video/*']}
      existingMedia={media}
    />
  );
};

export default MediaUpload;