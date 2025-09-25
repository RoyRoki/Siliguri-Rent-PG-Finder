import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeftIcon, 
  ChevronRightIcon, 
  XMarkIcon,
  SparklesIcon,
  CheckIcon
} from '@heroicons/react/24/outline';
import Button from './Button';

const OnboardingTour = ({ 
  isActive, 
  onComplete, 
  onSkip,
  steps = [],
  showProgress = true,
  allowSkip = true,
  theme = 'dark'
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [highlightPosition, setHighlightPosition] = useState({ top: 0, left: 0, width: 0, height: 0 });
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const overlayRef = useRef(null);

  const calculatePositions = () => {
    const step = steps[currentStep];
    if (!step?.target) return;

    const targetElement = typeof step.target === 'string' 
      ? document.querySelector(step.target)
      : step.target;

    if (!targetElement) return;

    const rect = targetElement.getBoundingClientRect();
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;

    // Calculate highlight position
    const padding = step.padding || 8;
    setHighlightPosition({
      top: rect.top + scrollY - padding,
      left: rect.left + scrollX - padding,
      width: rect.width + padding * 2,
      height: rect.height + padding * 2
    });

    // Calculate tooltip position
    const tooltipWidth = 320;
    const tooltipHeight = 200; // Estimated
    const margin = 16;

    let tooltipTop = rect.top + scrollY;
    let tooltipLeft = rect.right + scrollX + margin;

    // Adjust position based on step preferences or viewport constraints
    switch (step.placement) {
      case 'top':
        tooltipTop = rect.top + scrollY - tooltipHeight - margin;
        tooltipLeft = rect.left + scrollX + (rect.width - tooltipWidth) / 2;
        break;
      case 'bottom':
        tooltipTop = rect.bottom + scrollY + margin;
        tooltipLeft = rect.left + scrollX + (rect.width - tooltipWidth) / 2;
        break;
      case 'left':
        tooltipTop = rect.top + scrollY + (rect.height - tooltipHeight) / 2;
        tooltipLeft = rect.left + scrollX - tooltipWidth - margin;
        break;
      case 'right':
      default:
        tooltipTop = rect.top + scrollY + (rect.height - tooltipHeight) / 2;
        tooltipLeft = rect.right + scrollX + margin;
        break;
    }

    // Keep tooltip within viewport
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    if (tooltipLeft < margin) tooltipLeft = margin;
    if (tooltipLeft + tooltipWidth > viewportWidth - margin) {
      tooltipLeft = viewportWidth - tooltipWidth - margin;
    }

    if (tooltipTop < margin + scrollY) tooltipTop = margin + scrollY;
    if (tooltipTop + tooltipHeight > viewportHeight + scrollY - margin) {
      tooltipTop = viewportHeight + scrollY - tooltipHeight - margin;
    }

    setTooltipPosition({ top: tooltipTop, left: tooltipLeft });

    // Scroll element into view if needed
    targetElement.scrollIntoView({ 
      behavior: 'smooth', 
      block: 'center',
      inline: 'center'
    });
  };

  useEffect(() => {
    if (isActive && steps.length > 0) {
      setTimeout(calculatePositions, 100); // Small delay to ensure DOM is ready
      
      const handleResize = () => calculatePositions();
      const handleScroll = () => calculatePositions();

      window.addEventListener('resize', handleResize);
      window.addEventListener('scroll', handleScroll, true);

      return () => {
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('scroll', handleScroll, true);
      };
    }
  }, [isActive, currentStep, steps]);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (stepIndex) => {
    setCurrentStep(stepIndex);
  };

  const handleSkip = () => {
    onSkip();
  };

  const handleKeyDown = (e) => {
    switch (e.key) {
      case 'Escape':
        if (allowSkip) handleSkip();
        break;
      case 'ArrowLeft':
        prevStep();
        break;
      case 'ArrowRight':
      case 'Enter':
        nextStep();
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    if (isActive) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
      
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'unset';
      };
    }
  }, [isActive, currentStep]);

  if (!isActive || steps.length === 0) return null;

  const step = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;

  return (
    <AnimatePresence>
      <motion.div
        ref={overlayRef}
        className="fixed inset-0 z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

        {/* Highlight Area */}
        <motion.div
          className="absolute border-4 border-primary-400 rounded-lg shadow-2xl bg-transparent pointer-events-none"
          style={{
            top: highlightPosition.top,
            left: highlightPosition.left,
            width: highlightPosition.width,
            height: highlightPosition.height
          }}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {/* Pulsing effect */}
          <div className="absolute inset-0 border-4 border-primary-400 rounded-lg animate-ping opacity-30" />
        </motion.div>

        {/* Tooltip */}
        <motion.div
          className={`absolute w-80 p-6 rounded-2xl shadow-2xl pointer-events-auto ${
            theme === 'dark' 
              ? 'bg-gray-900 text-white border border-gray-700'
              : 'bg-white text-gray-900 border border-gray-200'
          }`}
          style={{
            top: tooltipPosition.top,
            left: tooltipPosition.left
          }}
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-2">
              {step.icon ? (
                <step.icon className="h-6 w-6 text-primary-400" />
              ) : (
                <SparklesIcon className="h-6 w-6 text-primary-400" />
              )}
              <div>
                {showProgress && (
                  <div className={`text-xs font-medium mb-1 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    Step {currentStep + 1} of {steps.length}
                  </div>
                )}
                <h3 className="text-lg font-semibold">
                  {step.title}
                </h3>
              </div>
            </div>
            
            {allowSkip && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleSkip}
                className="text-gray-400 hover:text-gray-200"
              >
                <XMarkIcon className="h-5 w-5" />
              </Button>
            )}
          </div>

          {/* Content */}
          <div className={`mb-6 text-sm leading-relaxed ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
          }`}>
            {step.content}
          </div>

          {/* Custom Action */}
          {step.action && (
            <div className="mb-6">
              {step.action}
            </div>
          )}

          {/* Progress Indicators */}
          {showProgress && steps.length > 1 && (
            <div className="flex justify-center space-x-2 mb-6">
              {steps.map((_, index) => (
                <button
                  key={index}
                  className={`w-2 h-2 rounded-full transition-all duration-200 ${
                    index === currentStep
                      ? 'bg-primary-400 w-8'
                      : index < currentStep
                      ? 'bg-green-400'
                      : 'bg-gray-400'
                  }`}
                  onClick={() => goToStep(index)}
                />
              ))}
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <div className="flex space-x-2">
              {allowSkip && (
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={handleSkip}
                  className="text-gray-400 hover:text-gray-200"
                >
                  Skip Tour
                </Button>
              )}
            </div>
            
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={prevStep}
                disabled={currentStep === 0}
                className="flex items-center space-x-1"
              >
                <ChevronLeftIcon className="h-4 w-4" />
                <span>Back</span>
              </Button>
              
              <Button
                variant="primary"
                size="sm"
                onClick={nextStep}
                className="flex items-center space-x-1"
              >
                {isLastStep ? (
                  <>
                    <CheckIcon className="h-4 w-4" />
                    <span>Complete</span>
                  </>
                ) : (
                  <>
                    <span>Next</span>
                    <ChevronRightIcon className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default OnboardingTour;