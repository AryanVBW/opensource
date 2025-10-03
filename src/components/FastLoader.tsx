'use client';

import React from 'react';

interface FastLoaderProps {
  message?: string;
  size?: 'small' | 'medium' | 'large';
  fullScreen?: boolean;
}

export function FastLoader({ 
  message = 'Loading...', 
  size = 'medium',
  fullScreen = false 
}: FastLoaderProps) {
  const sizeClasses = {
    small: 'h-8 w-8',
    medium: 'h-12 w-12',
    large: 'h-16 w-16',
  };

  const content = (
    <div className="flex flex-col items-center justify-center gap-4">
      {/* Animated loader */}
      <div className="relative">
        <div className={`${sizeClasses[size]} rounded-full border-4 border-orange-500/20 border-t-orange-500 animate-spin`}></div>
        <div className={`${sizeClasses[size]} absolute inset-0 rounded-full border-4 border-transparent border-r-blue-500 animate-spin`} style={{ animationDirection: 'reverse', animationDuration: '1s' }}></div>
      </div>
      
      {/* Loading message */}
      {message && (
        <p className="text-muted-foreground text-sm font-medium animate-pulse">
          {message}
        </p>
      )}
      
      {/* Progress dots */}
      <div className="flex gap-2">
        <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
        <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
      </div>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return content;
}

