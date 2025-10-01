import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';

const Card = ({
  children,
  className,
  padding = true,
  shadow = true,
  hover = false,
  glass = false,
  glow = false,
  animated = false,
  ...props
}) => {
  const classes = clsx(
    'rounded-2xl border transition-all duration-300',
    glass 
      ? 'backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20 dark:border-gray-700/20 shadow-glass dark:shadow-glass-dark'
      : 'bg-white dark:bg-gray-800 border-gray-200/60 dark:border-gray-700/60',
    shadow && !glass && 'shadow-soft dark:shadow-soft-dark',
    hover && 'hover:shadow-xl hover:scale-[1.02] cursor-pointer',
    glow && 'shadow-glow-primary',
    padding && 'p-6',
    className
  );

  if (animated) {
    return (
      <motion.div 
        className={classes} 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={hover ? { scale: 1.02 } : undefined}
        transition={{ duration: 0.3 }}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

const CardHeader = ({ children, className, ...props }) => {
  return (
    <div className={clsx('border-b border-gray-200 dark:border-gray-700 pb-4 mb-4', className)} {...props}>
      {children}
    </div>
  );
};

const CardTitle = ({ children, className, ...props }) => {
  return (
    <h3 className={clsx('text-lg font-semibold text-gray-900 dark:text-gray-100', className)} {...props}>
      {children}
    </h3>
  );
};

const CardContent = ({ children, className, ...props }) => {
  return (
    <div className={clsx('text-gray-700 dark:text-gray-300', className)} {...props}>
      {children}
    </div>
  );
};

const CardFooter = ({ children, className, ...props }) => {
  return (
    <div className={clsx('border-t border-gray-200 dark:border-gray-700 pt-4 mt-4', className)} {...props}>
      {children}
    </div>
  );
};

Card.Header = CardHeader;
Card.Title = CardTitle;
Card.Content = CardContent;
Card.Footer = CardFooter;

export default Card;