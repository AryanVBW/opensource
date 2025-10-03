'use client';

import React from 'react';

interface LoadingSkeletonProps {
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
  width?: string | number;
  height?: string | number;
  className?: string;
  count?: number;
}

export function LoadingSkeleton({
  variant = 'rectangular',
  width = '100%',
  height = '20px',
  className = '',
  count = 1,
}: LoadingSkeletonProps) {
  const getVariantClasses = () => {
    switch (variant) {
      case 'text':
        return 'h-4 rounded';
      case 'circular':
        return 'rounded-full';
      case 'rectangular':
        return 'rounded-lg';
      case 'card':
        return 'rounded-xl';
      default:
        return 'rounded-lg';
    }
  };

  const skeletonStyle = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
  };

  const skeletons = Array.from({ length: count }, (_, index) => (
    <div
      key={index}
      className={`bg-gradient-to-r from-muted via-muted/50 to-muted animate-pulse ${getVariantClasses()} ${className}`}
      style={skeletonStyle}
    />
  ));

  return count > 1 ? <div className="space-y-3">{skeletons}</div> : skeletons[0];
}

// Preset skeleton components for common use cases

export function CardSkeleton() {
  return (
    <div className="p-6 border border-border rounded-xl bg-card space-y-4">
      <LoadingSkeleton variant="rectangular" height={200} />
      <LoadingSkeleton variant="text" width="60%" />
      <LoadingSkeleton variant="text" width="80%" />
      <LoadingSkeleton variant="text" width="40%" />
    </div>
  );
}

export function ListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex items-center gap-4 p-4 border border-border rounded-lg bg-card">
          <LoadingSkeleton variant="circular" width={48} height={48} />
          <div className="flex-1 space-y-2">
            <LoadingSkeleton variant="text" width="70%" />
            <LoadingSkeleton variant="text" width="40%" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {Array.from({ length: columns }, (_, index) => (
          <LoadingSkeleton key={index} variant="text" height={24} />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }, (_, rowIndex) => (
        <div key={rowIndex} className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {Array.from({ length: columns }, (_, colIndex) => (
            <LoadingSkeleton key={colIndex} variant="text" height={20} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[85vh] px-4 text-center space-y-6">
      <LoadingSkeleton variant="text" width="60%" height={80} className="max-w-4xl" />
      <LoadingSkeleton variant="text" width="40%" height={32} className="max-w-2xl" />
      <div className="flex gap-4 mt-8">
        <LoadingSkeleton variant="rectangular" width={200} height={56} />
        <LoadingSkeleton variant="rectangular" width={200} height={56} />
      </div>
    </div>
  );
}

export function GlobeSkeleton() {
  return (
    <div className="relative w-full h-[600px] flex items-center justify-center">
      <LoadingSkeleton variant="circular" width={400} height={400} />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-muted-foreground animate-pulse">Loading Globe...</div>
      </div>
    </div>
  );
}

export function RepositoryCardSkeleton() {
  return (
    <div className="p-6 border border-border rounded-xl bg-card space-y-4">
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-2">
          <LoadingSkeleton variant="text" width="70%" height={24} />
          <LoadingSkeleton variant="text" width="90%" height={16} />
        </div>
        <LoadingSkeleton variant="rectangular" width={80} height={32} />
      </div>
      <div className="flex gap-4">
        <LoadingSkeleton variant="text" width={60} height={20} />
        <LoadingSkeleton variant="text" width={60} height={20} />
        <LoadingSkeleton variant="text" width={60} height={20} />
      </div>
    </div>
  );
}

export function IssueCardSkeleton() {
  return (
    <div className="p-4 border border-border rounded-lg bg-card space-y-3">
      <div className="flex items-center gap-2">
        <LoadingSkeleton variant="circular" width={24} height={24} />
        <LoadingSkeleton variant="text" width="80%" height={20} />
      </div>
      <LoadingSkeleton variant="text" width="60%" height={16} />
      <div className="flex gap-2">
        <LoadingSkeleton variant="rectangular" width={80} height={24} />
        <LoadingSkeleton variant="rectangular" width={80} height={24} />
      </div>
    </div>
  );
}

// Grid skeleton for repository/issue grids
export function GridSkeleton({ count = 6, type = 'card' }: { count?: number; type?: 'card' | 'repository' | 'issue' }) {
  const SkeletonComponent = 
    type === 'repository' ? RepositoryCardSkeleton :
    type === 'issue' ? IssueCardSkeleton :
    CardSkeleton;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }, (_, index) => (
        <SkeletonComponent key={index} />
      ))}
    </div>
  );
}

