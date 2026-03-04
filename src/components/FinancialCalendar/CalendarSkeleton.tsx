import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';

interface CalendarSkeletonProps {
  viewMode?: 'day' | 'week' | 'month';
}

export const CalendarSkeleton = ({ viewMode = 'month' }: CalendarSkeletonProps) => {
  return (
    <Card className="flex-1 p-6 bg-card border-border shadow-card">
      {/* Header Skeleton */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Skeleton className="w-5 h-5 rounded" />
            <Skeleton className="h-8 w-40" />
          </div>
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
        
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-32 rounded-lg" />
          <div className="flex gap-1">
            <Skeleton className="h-9 w-9 rounded" />
            <Skeleton className="h-9 w-9 rounded" />
          </div>
        </div>
      </div>

      {/* Legend Skeleton */}
      <div className="grid grid-cols-4 gap-4 mb-6 p-4 bg-muted/30 rounded-lg">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-3 w-16" />
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Skeleton className="w-3 h-3 rounded-full" />
                <Skeleton className="h-3 w-12" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="w-3 h-3 rounded-full" />
                <Skeleton className="h-3 w-16" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="w-3 h-3 rounded-full" />
                <Skeleton className="h-3 w-10" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Calendar Grid Skeleton */}
      {viewMode === 'month' && (
        <div className="space-y-2">
          {/* Week day headers */}
          <div className="grid grid-cols-7 gap-2 mb-2">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="flex justify-center py-2">
                <Skeleton className="h-4 w-8" />
              </div>
            ))}
          </div>
          
          {/* Calendar cells - 6 rows of 7 days */}
          <div className="grid grid-cols-7 gap-2">
            {[...Array(42)].map((_, i) => (
              <CalendarCellSkeleton key={i} />
            ))}
          </div>
        </div>
      )}

      {/* Week View Skeleton */}
      {viewMode === 'week' && (
        <div className="space-y-4">
          <div className="flex justify-center mb-4">
            <Skeleton className="h-6 w-48" />
          </div>
          
          <div className="grid grid-cols-7 gap-4 mb-2">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="flex justify-center py-2">
                <Skeleton className="h-4 w-8" />
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-4">
            {[...Array(7)].map((_, i) => (
              <CalendarCellSkeleton key={i} size="large" />
            ))}
          </div>
        </div>
      )}

      {/* Day View Skeleton */}
      {viewMode === 'day' && (
        <div className="space-y-6">
          <div className="text-center mb-6">
            <Skeleton className="h-8 w-64 mx-auto" />
            <Skeleton className="h-5 w-16 mx-auto mt-2 rounded-full" />
          </div>
          
          <div className="max-w-md mx-auto">
            <CalendarCellSkeleton size="xlarge" />
          </div>
        </div>
      )}
    </Card>
  );
};

interface CalendarCellSkeletonProps {
  size?: 'small' | 'large' | 'xlarge';
  key?: number;
}

const CalendarCellSkeleton = ({ size = 'small' }: CalendarCellSkeletonProps) => {
  const sizeClasses = {
    small: 'h-20 p-2',
    large: 'h-32 p-3',
    xlarge: 'h-48 p-4'
  };

  return (
    <div className={`${sizeClasses[size]} rounded-lg border border-border bg-card`}>
      <div className="flex flex-col h-full">
        <Skeleton className="h-4 w-6 mb-2" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-full" />
          {size !== 'small' && (
            <>
              <Skeleton className="h-3 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </>
          )}
          {size === 'xlarge' && (
            <>
              <Skeleton className="h-3 w-2/3 mt-2" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-4/5" />
            </>
          )}
        </div>
        <div className="flex items-center gap-1 mt-auto">
          <Skeleton className="w-2 h-2 rounded-full" />
          <Skeleton className="h-3 w-8" />
        </div>
      </div>
    </div>
  );
};

// Controls Panel Skeleton
export const ControlsPanelSkeleton = () => {
  return (
    <Card className="p-4 bg-card border-border shadow-card">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Skeleton className="w-5 h-5" />
          <Skeleton className="h-5 w-16" />
        </div>
        <Skeleton className="h-8 w-8" />
      </div>

      {/* Symbol Selection */}
      <div className="space-y-3">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-10 w-full rounded-md" />
      </div>

      {/* Quick Stats */}
      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 space-y-3">
        <Skeleton className="h-10 w-full rounded-md" />
        <Skeleton className="h-10 w-full rounded-md" />
        <Skeleton className="h-10 w-full rounded-md" />
      </div>
    </Card>
  );
};

// Data Panel Skeleton
export const DataPanelSkeleton = () => {
  return (
    <Card className="w-80 p-6 bg-card border-border shadow-card">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Skeleton className="w-5 h-5" />
          <Skeleton className="h-5 w-28" />
        </div>
        <Skeleton className="h-8 w-8" />
      </div>

      {/* Date & Symbol */}
      <div className="mb-4">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-5 w-20 mt-1 rounded-full" />
      </div>

      <Skeleton className="h-px w-full my-4" />

      {/* Metrics */}
      <div className="space-y-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-16" />
            </div>
            <Skeleton className="h-2 w-full rounded-full" />
          </div>
        ))}
      </div>

      {/* Order Book Section */}
      <Skeleton className="h-px w-full my-4" />
      <Skeleton className="h-4 w-24 mb-3" />
      <div className="space-y-2">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex justify-between">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-16" />
          </div>
        ))}
      </div>
    </Card>
  );
};

// Chart Skeleton
export const ChartSkeleton = () => {
  return (
    <Card className="p-6 bg-card border-border shadow-card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-20 mt-1" />
        </div>
        <Skeleton className="h-8 w-8" />
      </div>

      {/* Price Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="text-center p-3 bg-muted/30 rounded-lg">
            <Skeleton className="h-3 w-20 mx-auto mb-2" />
            <Skeleton className="h-6 w-24 mx-auto" />
          </div>
        ))}
      </div>

      {/* Chart Area */}
      <div className="h-80 flex items-end gap-1 p-4 bg-muted/20 rounded-lg">
        {[...Array(30)].map((_, i) => (
          <Skeleton 
            key={i} 
            className="flex-1" 
            style={{ height: `${Math.random() * 60 + 20}%` }}
          />
        ))}
      </div>

      {/* Volume bars */}
      <div className="h-20 flex items-end gap-1 mt-4 p-4 bg-muted/20 rounded-lg">
        {[...Array(30)].map((_, i) => (
          <Skeleton 
            key={i} 
            className="flex-1" 
            style={{ height: `${Math.random() * 80 + 10}%` }}
          />
        ))}
      </div>
    </Card>
  );
};
