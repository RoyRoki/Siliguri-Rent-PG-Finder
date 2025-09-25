import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';

const Tooltip = ({ 
  children, 
  content, 
  position = 'top',
  delay = 500,
  className = '',
  disabled = false,
  trigger = 'hover' // 'hover', 'click', 'manual'
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const timeoutRef = useRef(null);

  const calculatePosition = () => {
    if (!triggerRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current?.getBoundingClientRect();
    const scrollY = window.scrollY;
    const scrollX = window.scrollX;

    let top, left;

    switch (position) {
      case 'top':
        top = triggerRect.top + scrollY - (tooltipRect?.height || 0) - 8;
        left = triggerRect.left + scrollX + triggerRect.width / 2 - (tooltipRect?.width || 0) / 2;
        break;
      case 'bottom':
        top = triggerRect.bottom + scrollY + 8;
        left = triggerRect.left + scrollX + triggerRect.width / 2 - (tooltipRect?.width || 0) / 2;
        break;
      case 'left':
        top = triggerRect.top + scrollY + triggerRect.height / 2 - (tooltipRect?.height || 0) / 2;
        left = triggerRect.left + scrollX - (tooltipRect?.width || 0) - 8;
        break;
      case 'right':
        top = triggerRect.top + scrollY + triggerRect.height / 2 - (tooltipRect?.height || 0) / 2;
        left = triggerRect.right + scrollX + 8;
        break;
      default:
        top = triggerRect.top + scrollY - (tooltipRect?.height || 0) - 8;
        left = triggerRect.left + scrollX + triggerRect.width / 2 - (tooltipRect?.width || 0) / 2;
    }

    // Keep tooltip within viewport
    const padding = 16;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    if (left < padding) left = padding;
    if (left + (tooltipRect?.width || 0) > viewportWidth - padding) {
      left = viewportWidth - (tooltipRect?.width || 0) - padding;
    }

    if (top < padding + scrollY) top = padding + scrollY;
    if (top + (tooltipRect?.height || 0) > viewportHeight + scrollY - padding) {
      top = viewportHeight + scrollY - (tooltipRect?.height || 0) - padding;
    }

    setTooltipPosition({ top, left });
  };

  const showTooltip = () => {
    if (disabled) return;
    
    if (trigger === 'hover') {
      timeoutRef.current = setTimeout(() => {
        setIsVisible(true);
      }, delay);
    } else {
      setIsVisible(true);
    }
  };

  const hideTooltip = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  };

  const toggleTooltip = () => {
    if (isVisible) {
      hideTooltip();
    } else {
      showTooltip();
    }
  };

  useEffect(() => {
    if (isVisible) {
      calculatePosition();
      
      const handleResize = () => {
        calculatePosition();
      };
      
      const handleScroll = () => {
        calculatePosition();
      };

      window.addEventListener('resize', handleResize);
      window.addEventListener('scroll', handleScroll, true);

      return () => {
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('scroll', handleScroll, true);
      };
    }
  }, [isVisible, position]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const getArrowClasses = () => {
    const baseClasses = 'absolute w-2 h-2 bg-gray-900 dark:bg-gray-100 transform rotate-45';
    
    switch (position) {
      case 'top':
        return `${baseClasses} -bottom-1 left-1/2 -translate-x-1/2`;
      case 'bottom':
        return `${baseClasses} -top-1 left-1/2 -translate-x-1/2`;
      case 'left':
        return `${baseClasses} -right-1 top-1/2 -translate-y-1/2`;
      case 'right':
        return `${baseClasses} -left-1 top-1/2 -translate-y-1/2`;
      default:
        return `${baseClasses} -bottom-1 left-1/2 -translate-x-1/2`;
    }
  };

  const triggerProps = {
    ref: triggerRef,
    ...(trigger === 'hover' && {
      onMouseEnter: showTooltip,
      onMouseLeave: hideTooltip,
      onFocus: showTooltip,
      onBlur: hideTooltip
    }),
    ...(trigger === 'click' && {
      onClick: toggleTooltip
    })
  };

  const tooltip = (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          ref={tooltipRef}
          className={`fixed z-50 px-3 py-2 text-sm text-white bg-gray-900 dark:bg-gray-100 dark:text-gray-900 rounded-lg shadow-lg pointer-events-none max-w-xs ${className}`}
          style={{
            top: tooltipPosition.top,
            left: tooltipPosition.left
          }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.15 }}
        >
          {content}
          <div className={getArrowClasses()} />
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      {React.cloneElement(children, triggerProps)}
      {createPortal(tooltip, document.body)}
    </>
  );
};

export default Tooltip;