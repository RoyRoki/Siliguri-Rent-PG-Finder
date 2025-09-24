import React from 'react';
import { clsx } from 'clsx';

const Card = ({
  children,
  className,
  padding = true,
  shadow = true,
  hover = false,
  ...props
}) => {
  const classes = clsx(
    'bg-white rounded-lg border border-gray-200',
    shadow && 'shadow-md',
    hover && 'hover:shadow-lg transition-shadow duration-200',
    padding && 'p-6',
    className
  );

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

const CardHeader = ({ children, className, ...props }) => {
  return (
    <div className={clsx('border-b border-gray-200 pb-4 mb-4', className)} {...props}>
      {children}
    </div>
  );
};

const CardTitle = ({ children, className, ...props }) => {
  return (
    <h3 className={clsx('text-lg font-semibold text-gray-900', className)} {...props}>
      {children}
    </h3>
  );
};

const CardContent = ({ children, className, ...props }) => {
  return (
    <div className={clsx('text-gray-700', className)} {...props}>
      {children}
    </div>
  );
};

const CardFooter = ({ children, className, ...props }) => {
  return (
    <div className={clsx('border-t border-gray-200 pt-4 mt-4', className)} {...props}>
      {children}
    </div>
  );
};

Card.Header = CardHeader;
Card.Title = CardTitle;
Card.Content = CardContent;
Card.Footer = CardFooter;

export default Card;