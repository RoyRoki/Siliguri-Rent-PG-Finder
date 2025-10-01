import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeftIcon, 
  ChevronRightIcon, 
  XMarkIcon, 
  PlayIcon, 
  PauseIcon,
  ArrowsPointingOutIcon,
  MagnifyingGlassPlusIcon
} from '@heroicons/react/24/outline';

const PropertyGallery = ({ 
  media = [], 
  title = "Property Gallery",
  autoplay = true,
  autoplayInterval = 5000,
  className = ""
}) => {
  // Process media array to handle both old and new formats
  const processedMedia = media.map((item, index) => {
    // Handle new media format (from Cloudinary upload)
    if (typeof item === 'object' && item.url) {
      return {
        src: item.url,
        thumbnail: item.thumbnail || item.url,
        type: item.type?.startsWith('video/') ? 'video' : 'image',
        alt: item.originalName || item.name || `Property image ${index + 1}`,
        ...item
      };
    }
    // Handle old format or string URLs
    else if (typeof item === 'string') {
      return {
        src: item,
        thumbnail: item,
        type: 'image',
        alt: `Property image ${index + 1}`
      };
    }
    // Handle existing format
    else {
      return {
        src: item.src || item.url || item,
        thumbnail: item.thumbnail || item.src || item.url || item,
        type: item.type || 'image',
        alt: item.alt || `Property image ${index + 1}`,
        ...item
      };
    }
  });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isAutoplay, setIsAutoplay] = useState(autoplay);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [dragConstraints, setDragConstraints] = useState(null);
  
  const autoplayRef = useRef(null);
  const containerRef = useRef(null);

  // Autoplay functionality
  useEffect(() => {
    if (isAutoplay && processedMedia.length > 1) {
      autoplayRef.current = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % processedMedia.length);
      }, autoplayInterval);
    } else {
      clearInterval(autoplayRef.current);
    }

    return () => clearInterval(autoplayRef.current);
  }, [isAutoplay, processedMedia.length, autoplayInterval]);

  // Update drag constraints when zoom changes
  useEffect(() => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setDragConstraints({
        left: -rect.width * (zoomLevel - 1) / 2,
        right: rect.width * (zoomLevel - 1) / 2,
        top: -rect.height * (zoomLevel - 1) / 2,
        bottom: rect.height * (zoomLevel - 1) / 2
      });
    }
  }, [zoomLevel]);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + processedMedia.length) % processedMedia.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % processedMedia.length);
  };

  const toggleAutoplay = () => {
    setIsAutoplay(!isAutoplay);
  };

  const openFullscreen = () => {
    setIsFullscreen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeFullscreen = () => {
    setIsFullscreen(false);
    document.body.style.overflow = 'unset';
    setZoomLevel(1);
    setIsZoomed(false);
  };

  const zoomIn = () => {
    if (zoomLevel < 3) {
      setZoomLevel(prev => prev + 0.5);
      setIsZoomed(true);
    }
  };

  const zoomOut = () => {
    if (zoomLevel > 1) {
      setZoomLevel(prev => prev - 0.5);
      if (zoomLevel <= 1.5) {
        setIsZoomed(false);
      }
    }
  };

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isFullscreen) {
        switch (e.key) {
          case 'Escape':
            closeFullscreen();
            break;
          case 'ArrowLeft':
            goToPrevious();
            break;
          case 'ArrowRight':
            goToNext();
            break;
          case '+':
          case '=':
            zoomIn();
            break;
          case '-':
            zoomOut();
            break;
          default:
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, zoomLevel]);

  if (!processedMedia || processedMedia.length === 0) {
    return (
      <div className={`aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center ${className}`}>
        <div className="text-gray-500 dark:text-gray-400 text-center">
          <div className="text-4xl mb-2">📷</div>
          <p>No media available</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={`relative group ${className}`} ref={containerRef}>
        {/* Main Media Display */}
        <div className="relative aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
          {processedMedia[currentIndex].type === 'image' ? (
            <img
              src={processedMedia[currentIndex].src}
              alt={processedMedia[currentIndex].alt || `Property image ${currentIndex + 1}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <video
              src={processedMedia[currentIndex].src}
              className="w-full h-full object-cover"
              controls
              poster={processedMedia[currentIndex].thumbnail}
            />
          )}

          {/* Navigation Buttons */}
          {processedMedia.length > 1 && (
            <>
              <motion.button
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                onClick={goToPrevious}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <ChevronLeftIcon className="h-6 w-6" />
              </motion.button>
              
              <motion.button
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                onClick={goToNext}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <ChevronRightIcon className="h-6 w-6" />
              </motion.button>
            </>
          )}

          {/* Action Buttons */}
          <div className="absolute top-4 right-4 flex space-x-2">
            {media.length > 1 && (
              <motion.button
                className="bg-black/50 text-white p-2 rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={toggleAutoplay}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {isAutoplay ? (
                  <PauseIcon className="h-5 w-5" />
                ) : (
                  <PlayIcon className="h-5 w-5" />
                )}
              </motion.button>
            )}
            
            <motion.button
              className="bg-black/50 text-white p-2 rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => openFullscreen()}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ArrowsPointingOutIcon className="h-5 w-5" />
            </motion.button>
          </div>

          {/* Image Counter */}
          {processedMedia.length > 1 && (
            <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm backdrop-blur-sm">
              {currentIndex + 1} / {processedMedia.length}
            </div>
          )}
        </div>

        {/* Thumbnail Strip */}
        {processedMedia.length > 1 && (
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {processedMedia.map((item, index) => (
              <motion.div
                key={index}
                className={`flex-shrink-0 cursor-pointer rounded-lg overflow-hidden border-2 transition-all ${
                  index === currentIndex 
                    ? 'border-primary-500 shadow-lg' 
                    : 'border-transparent hover:border-gray-300'
                }`}
                onClick={() => setCurrentIndex(index)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {item.type === 'image' ? (
                  <img
                    src={item.thumbnail}
                    alt={item.alt}
                    className="w-20 h-16 object-cover"
                  />
                ) : (
                  <div className="w-20 h-16 bg-gray-800 flex items-center justify-center relative">
                    {item.thumbnail ? (
                      <img src={item.thumbnail} alt="Video thumbnail" className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-white text-xs">Video</div>
                    )}
                    <PlayIcon className="absolute inset-0 m-auto h-4 w-4 text-white" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Modal */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            className="fixed inset-0 bg-black z-50 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Close Button */}
            <motion.button
              className="absolute top-6 right-6 text-white p-2 hover:bg-white/20 rounded-full z-10"
              onClick={closeFullscreen}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <XMarkIcon className="h-8 w-8" />
            </motion.button>

            {/* Zoom Controls */}
            {media[currentIndex].type === 'image' && (
              <div className="absolute top-6 left-6 flex space-x-2 z-10">
                <motion.button
                  className="text-white p-2 hover:bg-white/20 rounded-full disabled:opacity-50"
                  onClick={zoomIn}
                  disabled={zoomLevel >= 3}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <MagnifyingGlassPlusIcon className="h-6 w-6" />
                </motion.button>
                
                <motion.button
                  className="text-white p-2 hover:bg-white/20 rounded-full disabled:opacity-50"
                  onClick={zoomOut}
                  disabled={zoomLevel <= 1}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <MagnifyingGlassPlusIcon className="h-6 w-6 rotate-180" />
                </motion.button>
                
                <div className="text-white px-3 py-2 bg-black/50 rounded-full text-sm">
                  {Math.round(zoomLevel * 100)}%
                </div>
              </div>
            )}

            {/* Navigation */}
            {media.length > 1 && (
              <>
                <motion.button
                  className="absolute left-6 top-1/2 transform -translate-y-1/2 text-white p-4 hover:bg-white/20 rounded-full"
                  onClick={goToPrevious}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <ChevronLeftIcon className="h-8 w-8" />
                </motion.button>
                
                <motion.button
                  className="absolute right-6 top-1/2 transform -translate-y-1/2 text-white p-4 hover:bg-white/20 rounded-full"
                  onClick={goToNext}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <ChevronRightIcon className="h-8 w-8" />
                </motion.button>
              </>
            )}

            {/* Main Media Display */}
            <div className="flex items-center justify-center w-full h-full p-8">
              {media[currentIndex].type === 'image' ? (
                <motion.img
                  key={`fullscreen-${currentIndex}`}
                  src={media[currentIndex].src}
                  alt={media[currentIndex].alt}
                  className="max-w-full max-h-full object-contain cursor-move"
                  style={{ scale: zoomLevel }}
                  drag={isZoomed}
                  dragConstraints={dragConstraints}
                  dragElastic={0.1}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                />
              ) : (
                <video
                  key={`fullscreen-video-${currentIndex}`}
                  src={media[currentIndex].src}
                  className="max-w-full max-h-full"
                  controls
                  autoPlay
                  poster={media[currentIndex].thumbnail}
                />
              )}
            </div>

            {/* Bottom Info */}
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 text-center text-white">
              <h3 className="text-lg font-semibold mb-2">{title}</h3>
              {media.length > 1 && (
                <div className="text-sm opacity-75">
                  {currentIndex + 1} of {media.length}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default PropertyGallery;