import React from 'react';

const LoadingSpinner = ({
  size = 'default',
  color = 'orange',
  className = ''
}) => {
  const sizeClasses = {
    small: 'h-4 w-4',
    default: 'h-8 w-8',
    large: 'h-16 w-16',
    xl: 'h-32 w-32'
  };

  const colorClasses = {
    orange: 'border-orange-500',
    gray: 'border-gray-500',
    white: 'border-white',
    green: 'border-green-500',
    blue: 'border-blue-500'
  };

  return (
    <div className={`animate-spin rounded-full border-b-2 ${sizeClasses[size]} ${colorClasses[color]} ${className}`} />
  );
};

export default LoadingSpinner;
