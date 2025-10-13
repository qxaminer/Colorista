import React from 'react';

interface LoadingSkeletonProps {
  className?: string;
}

/**
 * Basic loading skeleton component with animated shimmer effect
 */
export function LoadingSkeleton({ className = '' }: LoadingSkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-slate-200 dark:bg-slate-700 rounded ${className}`}
      role="status"
      aria-label="Loading..."
    />
  );
}

/**
 * Color wheel loading skeleton
 */
export function ColorWheelSkeleton() {
  return (
    <div className="w-full space-y-4" role="status" aria-label="Loading color wheel...">
      <div className="flex items-center justify-center">
        <LoadingSkeleton className="w-64 h-64 rounded-full" />
      </div>
      <div className="text-center">
        <LoadingSkeleton className="w-32 h-4 mx-auto mb-2" />
        <LoadingSkeleton className="w-24 h-3 mx-auto" />
      </div>
    </div>
  );
}

/**
 * Color analysis loading skeleton
 */
export function ColorAnalysisSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading color analysis...">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <LoadingSkeleton className="w-48 h-6" />
        <LoadingSkeleton className="w-20 h-8" />
      </div>
      
      {/* Desktop grid skeleton */}
      <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="space-y-3">
            <LoadingSkeleton className="w-full h-24" />
            <div className="space-y-2 p-3">
              <LoadingSkeleton className="w-20 h-4" />
              <LoadingSkeleton className="w-16 h-3" />
              <LoadingSkeleton className="w-24 h-3" />
            </div>
          </div>
        ))}
      </div>
      
      {/* Mobile layout skeleton */}
      <div className="md:hidden space-y-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="flex items-center gap-3 p-3">
            <LoadingSkeleton className="w-12 h-12 rounded-lg flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <LoadingSkeleton className="w-20 h-4" />
              <LoadingSkeleton className="w-32 h-3" />
            </div>
          </div>
        ))}
      </div>
      
      {/* Palette preview skeleton */}
      <div className="space-y-2">
        <LoadingSkeleton className="w-24 h-4" />
        <LoadingSkeleton className="w-full h-16 rounded-lg" />
      </div>
    </div>
  );
}

/**
 * Pencil recommendations loading skeleton
 */
export function PencilRecommendationsSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading pencil recommendations...">
      {/* Header */}
      <LoadingSkeleton className="w-64 h-6" />
      
      {/* Color cards */}
      <div className="space-y-8">
        {Array.from({ length: 4 }).map((_, colorIndex) => (
          <div key={colorIndex} className="space-y-4">
            {/* Color header */}
            <div className="flex items-center gap-3">
              <LoadingSkeleton className="w-6 h-6 rounded-full" />
              <LoadingSkeleton className="w-24 h-5" />
            </div>
            
            {/* Pencil matches */}
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, matchIndex) => (
                <div key={matchIndex} className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <LoadingSkeleton className="w-16 h-4" />
                    <LoadingSkeleton className="w-12 h-6 rounded-full" />
                  </div>
                  <LoadingSkeleton className="w-32 h-4" />
                  <LoadingSkeleton className="w-20 h-3" />
                  <div className="flex items-center gap-2">
                    <LoadingSkeleton className="w-4 h-4" />
                    <LoadingSkeleton className="w-24 h-3" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Line extractor loading skeleton
 */
export function LineExtractorSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading line extractor...">
      {/* Controls skeleton */}
      <div className="space-y-4">
        <LoadingSkeleton className="w-24 h-4" />
        <div className="flex gap-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <LoadingSkeleton key={index} className="w-16 h-8" />
          ))}
        </div>
      </div>
      
      <div className="space-y-4">
        <LoadingSkeleton className="w-32 h-4" />
        <div className="flex gap-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <LoadingSkeleton key={index} className="w-16 h-8" />
          ))}
        </div>
      </div>
      
      {/* Canvas area */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <LoadingSkeleton className="w-32 h-4" />
          <LoadingSkeleton className="w-24 h-8" />
        </div>
        <LoadingSkeleton className="w-full h-80 rounded-lg" />
      </div>
      
      {/* Action buttons */}
      <div className="flex gap-2 pt-4">
        <LoadingSkeleton className="w-32 h-10" />
        <LoadingSkeleton className="w-28 h-10" />
        <LoadingSkeleton className="w-24 h-10" />
      </div>
    </div>
  );
}

/**
 * Processing indicator with spinner and text
 */
export function ProcessingIndicator({ message = 'Processing...' }: { message?: string }) {
  return (
    <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
      <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      <span className="text-sm text-blue-700 dark:text-blue-300">
        {message}
      </span>
    </div>
  );
}

export default LoadingSkeleton;