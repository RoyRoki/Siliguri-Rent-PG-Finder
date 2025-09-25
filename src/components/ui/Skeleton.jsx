import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';

const Skeleton = ({ 
  className, 
  variant = 'rectangular',
  width,
  height,
  animated = true,
  lines,
  ...props 
}) => {
  const baseClasses = 'loading-shimmer rounded';
  
  const variantClasses = {
    rectangular: 'rounded-lg',
    circular: 'rounded-full',
    text: 'rounded h-4',
    avatar: 'rounded-full w-10 h-10',
    card: 'rounded-2xl h-48',
    button: 'rounded-xl h-10'
  };

  const classes = clsx(
    baseClasses,
    variantClasses[variant],
    className
  );

  const style = {
    width: width || (variant === 'text' ? '100%' : undefined),
    height: height || (variant === 'rectangular' ? '1rem' : undefined),
    ...(props.style || {})
  };

  if (lines) {
    return (
      <div className="space-y-3">
        {Array.from({ length: lines }, (_, i) => (
          <motion.div
            key={i}
            className={clsx(classes, 'h-4')}
            style={{
              ...style,
              width: i === lines - 1 ? '75%' : '100%'
            }}
            initial={animated ? { opacity: 0 } : undefined}
            animate={animated ? { opacity: 1 } : undefined}
            transition={animated ? { delay: i * 0.1 } : undefined}
            {...props}
          />
        ))}
      </div>
    );
  }

  if (animated) {
    return (
      <motion.div
        className={classes}
        style={style}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        {...props}
      />
    );
  }

  return (
    <div
      className={classes}
      style={style}
      {...props}
    />
  );
};

// Property Card Skeleton
export const PropertyCardSkeleton = ({ animated = true }) => {
  return (
    <div className="card">
      <Skeleton variant="card" className="mb-4" animated={animated} />
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton variant="button" className="w-16 h-6" animated={animated} />
          <Skeleton variant="text" className="w-24 h-6" animated={animated} />
        </div>
        <Skeleton lines={2} animated={animated} />
        <Skeleton variant="text" className="w-32 h-4" animated={animated} />
        <div className="flex gap-2">
          <Skeleton variant="button" className="w-16 h-6" animated={animated} />
          <Skeleton variant="button" className="w-20 h-6" animated={animated} />
        </div>
        <Skeleton variant="button" className="w-full h-10 mt-4" animated={animated} />
      </div>
    </div>
  );
};

// Search Results Skeleton
export const SearchResultsSkeleton = ({ count = 6, animated = true }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }, (_, i) => (
        <motion.div
          key={i}
          initial={animated ? { opacity: 0, y: 20 } : undefined}
          animate={animated ? { opacity: 1, y: 0 } : undefined}
          transition={animated ? { delay: i * 0.1 } : undefined}
        >
          <PropertyCardSkeleton animated={animated} />
        </motion.div>
      ))}
    </div>
  );
};

// Profile Skeleton
export const ProfileSkeleton = ({ animated = true }) => {
  return (
    <div className="card p-6">
      <div className="flex items-center space-x-4 mb-4">
        <Skeleton variant="avatar" className="w-16 h-16" animated={animated} />
        <div className="space-y-2 flex-1">
          <Skeleton variant="text" className="w-32 h-5" animated={animated} />
          <Skeleton variant="text" className="w-48 h-4" animated={animated} />
        </div>
      </div>
      <div className="space-y-3">
        <Skeleton lines={3} animated={animated} />
      </div>
    </div>
  );
};

// Table Skeleton
export const TableSkeleton = ({ rows = 5, cols = 4, animated = true }) => {
  return (
    <div className="card p-6">
      {/* Table Header */}
      <div className="grid gap-4 mb-4" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {Array.from({ length: cols }, (_, i) => (
          <Skeleton key={i} variant="text" className="h-5" animated={animated} />
        ))}
      </div>
      
      {/* Table Rows */}
      <div className="space-y-3">
        {Array.from({ length: rows }, (_, rowIndex) => (
          <motion.div
            key={rowIndex}
            className="grid gap-4"
            style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
            initial={animated ? { opacity: 0 } : undefined}
            animate={animated ? { opacity: 1 } : undefined}
            transition={animated ? { delay: rowIndex * 0.1 } : undefined}
          >
            {Array.from({ length: cols }, (_, colIndex) => (
              <Skeleton key={colIndex} variant="text" className="h-4" animated={animated} />
            ))}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// Dashboard Stats Skeleton
export const DashboardStatsSkeleton = ({ count = 4, animated = true }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }, (_, i) => (
        <motion.div
          key={i}
          initial={animated ? { opacity: 0, scale: 0.95 } : undefined}
          animate={animated ? { opacity: 1, scale: 1 } : undefined}
          transition={animated ? { delay: i * 0.1 } : undefined}
        >
          <div className="card">
            <div className="flex items-center">
              <Skeleton variant="circular" className="w-12 h-12 mr-4" animated={animated} />
              <div className="flex-1 space-y-2">
                <Skeleton variant="text" className="w-20 h-4" animated={animated} />
                <Skeleton variant="text" className="w-16 h-6" animated={animated} />
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default Skeleton;