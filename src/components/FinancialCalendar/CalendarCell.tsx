import { useState } from 'react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { ChevronUp, ChevronDown, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export interface CalendarCellData {
  date: Date;
  volatility?: number;
  liquidity?: number;
  performance?: number;
  volume?: number;
  high?: number;
  low?: number;
  open?: number;
  close?: number;
  isToday?: boolean;
  isSelected?: boolean;
  isCurrentMonth?: boolean;
  isFutureWithoutData?: boolean;
}

interface FilterState {
  showVolatility: boolean;
  showLiquidity: boolean;
  showPerformance: boolean;
  volatilityThreshold: number;
  colorScheme: string;
}

interface CalendarCellProps {
  data: CalendarCellData;
  onClick?: (data: CalendarCellData) => void;
  viewMode: 'day' | 'week' | 'month';
  filters?: FilterState;
}

export const CalendarCell = ({ data, onClick, viewMode, filters }: CalendarCellProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const colorScheme = filters?.colorScheme || 'default';

  // Color scheme configurations
  const colorSchemes = {
    default: {
      volatilityLow: 'bg-volatility-low/20 border-volatility-low',
      volatilityMediumLow: 'bg-volatility-medium-low/20 border-volatility-medium-low',
      volatilityMedium: 'bg-volatility-medium/20 border-volatility-medium',
      volatilityMediumHigh: 'bg-volatility-medium-high/20 border-volatility-medium-high',
      volatilityHigh: 'bg-volatility-high/20 border-volatility-high',
      volatilityBarLow: 'bg-volatility-low',
      volatilityBarMediumLow: 'bg-volatility-medium-low',
      volatilityBarMedium: 'bg-volatility-medium',
      volatilityBarMediumHigh: 'bg-volatility-medium-high',
      volatilityBarHigh: 'bg-volatility-high',
      gain: 'text-gain',
      loss: 'text-loss',
      neutral: 'text-neutral',
    },
    'high-contrast': {
      volatilityLow: 'bg-emerald-500/30 border-emerald-500',
      volatilityMediumLow: 'bg-yellow-500/30 border-yellow-500',
      volatilityMedium: 'bg-orange-500/30 border-orange-500',
      volatilityMediumHigh: 'bg-red-500/30 border-red-500',
      volatilityHigh: 'bg-red-700/30 border-red-700',
      volatilityBarLow: 'bg-emerald-500',
      volatilityBarMediumLow: 'bg-yellow-500',
      volatilityBarMedium: 'bg-orange-500',
      volatilityBarMediumHigh: 'bg-red-500',
      volatilityBarHigh: 'bg-red-700',
      gain: 'text-emerald-400',
      loss: 'text-red-400',
      neutral: 'text-gray-400',
    },
    colorblind: {
      // Using blue/orange for colorblind-friendly palette
      volatilityLow: 'bg-blue-400/20 border-blue-400',
      volatilityMediumLow: 'bg-blue-300/20 border-blue-300',
      volatilityMedium: 'bg-amber-400/20 border-amber-400',
      volatilityMediumHigh: 'bg-orange-400/20 border-orange-400',
      volatilityHigh: 'bg-orange-600/20 border-orange-600',
      volatilityBarLow: 'bg-blue-400',
      volatilityBarMediumLow: 'bg-blue-300',
      volatilityBarMedium: 'bg-amber-400',
      volatilityBarMediumHigh: 'bg-orange-400',
      volatilityBarHigh: 'bg-orange-600',
      gain: 'text-blue-400',
      loss: 'text-orange-500',
      neutral: 'text-gray-400',
    },
    dark: {
      volatilityLow: 'bg-teal-600/30 border-teal-500',
      volatilityMediumLow: 'bg-lime-600/30 border-lime-500',
      volatilityMedium: 'bg-amber-600/30 border-amber-500',
      volatilityMediumHigh: 'bg-rose-600/30 border-rose-500',
      volatilityHigh: 'bg-rose-800/30 border-rose-700',
      volatilityBarLow: 'bg-teal-500',
      volatilityBarMediumLow: 'bg-lime-500',
      volatilityBarMedium: 'bg-amber-500',
      volatilityBarMediumHigh: 'bg-rose-500',
      volatilityBarHigh: 'bg-rose-700',
      gain: 'text-teal-400',
      loss: 'text-rose-400',
      neutral: 'text-slate-400',
    },
  };

  const colors = colorSchemes[colorScheme as keyof typeof colorSchemes] || colorSchemes.default;

  const getVolatilityColor = (volatility?: number) => {
    if (!volatility) return 'bg-muted';
    if (volatility < 10) return colors.volatilityLow;
    if (volatility < 20) return colors.volatilityMediumLow;
    if (volatility < 35) return colors.volatilityMedium;
    if (volatility < 50) return colors.volatilityMediumHigh;
    return colors.volatilityHigh;
  };

  const getVolatilityBarColor = (volatility?: number) => {
    if (!volatility) return 'bg-muted';
    if (volatility < 10) return colors.volatilityBarLow;
    if (volatility < 20) return colors.volatilityBarMediumLow;
    if (volatility < 35) return colors.volatilityBarMedium;
    if (volatility < 50) return colors.volatilityBarMediumHigh;
    return colors.volatilityBarHigh;
  };

  const getPerformanceIndicator = (performance?: number) => {
    if (!performance) return null;
    
    if (performance > 0) {
      return (
        <div className={cn("flex items-center text-xs", colors.gain)}>
          <ChevronUp className="w-3 h-3" />
          <span>{performance.toFixed(1)}%</span>
        </div>
      );
    } else if (performance < 0) {
      return (
        <div className={cn("flex items-center text-xs", colors.loss)}>
          <ChevronDown className="w-3 h-3" />
          <span>{Math.abs(performance).toFixed(1)}%</span>
        </div>
      );
    }
    
    return (
      <div className={cn("flex items-center text-xs", colors.neutral)}>
        <span>0.0%</span>
      </div>
    );
  };

  const getLiquidityIndicator = (liquidity?: number) => {
    if (!liquidity) return null;
    
    let intensity = 'low';
    if (liquidity > 1000000) intensity = 'high';
    else if (liquidity > 100000) intensity = 'medium';
    
    return (
      <div className={cn(
        "w-2 h-2 rounded-full",
        `bg-liquidity-${intensity}`
      )} />
    );
  };

  const formatTooltipData = () => {
    return (
      <div className="space-y-2 text-sm">
        <div className="font-semibold">
          {data.date.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
        
        {data.performance !== undefined && (
          <div className="flex justify-between">
            <span>Performance:</span>
            <span className={cn(
              data.performance > 0 ? colors.gain : 
              data.performance < 0 ? colors.loss : colors.neutral
            )}>
              {data.performance > 0 ? '+' : ''}{data.performance.toFixed(2)}%
            </span>
          </div>
        )}
        
        {data.volatility !== undefined && (
          <div className="flex justify-between">
            <span>Volatility:</span>
            <span>{data.volatility.toFixed(1)}%</span>
          </div>
        )}
        
        {data.volume !== undefined && (
          <div className="flex justify-between">
            <span>Volume:</span>
            <span>{data.volume.toLocaleString()}</span>
          </div>
        )}
        
        {data.high !== undefined && data.low !== undefined && (
          <div className="flex justify-between">
            <span>Range:</span>
            <span>${data.low.toLocaleString()} - ${data.high.toLocaleString()}</span>
          </div>
        )}
        
        {data.liquidity !== undefined && (
          <div className="flex justify-between">
            <span>Liquidity:</span>
            <span>${data.liquidity.toLocaleString()}</span>
          </div>
        )}
      </div>
    );
  };

  // Adjust cell size based on view mode
  const getCellClasses = () => {
    const baseClasses = "relative border rounded-lg cursor-pointer transition-all duration-200";
    
    if (viewMode === 'day') {
      return cn(
        baseClasses,
        "p-8 min-h-[300px]",
        "hover:scale-105 hover:shadow-lg hover:z-10"
      );
    } else if (viewMode === 'week') {
      return cn(
        baseClasses,
        "p-4 min-h-[120px]",
        "hover:scale-105 hover:shadow-md hover:z-10"
      );
    } else {
      return cn(
        baseClasses,
        "p-2",
        "hover:scale-105 hover:shadow-md hover:z-10"
      );
    }
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className={cn(
              getCellClasses(),
              getVolatilityColor(data.volatility),
              data.isToday && "ring-2 ring-primary shadow-glow",
              data.isSelected && "ring-2 ring-accent bg-accent/10",
              !data.isCurrentMonth && "opacity-40",
              data.isFutureWithoutData && "opacity-20 cursor-not-allowed",
              isHovered && "transform scale-105 shadow-card"
            )}
            onClick={() => !data.isFutureWithoutData && onClick?.(data)}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {/* Date */}
            <div className={cn(
              "font-medium mb-1",
              viewMode === 'day' ? "text-3xl" : viewMode === 'week' ? "text-lg" : "text-sm",
              data.isToday ? "text-primary" : "text-foreground",
              data.isFutureWithoutData && "text-muted-foreground"
            )}>
              {viewMode === 'day' ? format(data.date, 'd') : data.date.getDate()}
            </div>

            {/* Future date indicator */}
            {data.isFutureWithoutData && (
              <div className="text-xs text-muted-foreground text-center mb-2">
                No data available
              </div>
            )}

            {/* Performance Indicator */}
            {!data.isFutureWithoutData && (
              <div className="flex items-center justify-between mb-1">
                {filters?.showPerformance && getPerformanceIndicator(data.performance)}
                {filters?.showLiquidity && getLiquidityIndicator(data.liquidity)}
              </div>
            )}

            {/* Volatility Bar */}
            {!data.isFutureWithoutData && filters?.showVolatility && data.volatility !== undefined && (
              <div className={cn(
                "w-full bg-muted/30 rounded-full mb-1",
                viewMode === 'day' ? "h-4" : viewMode === 'week' ? "h-2" : "h-1"
              )}>
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300",
                    getVolatilityBarColor(data.volatility)
                  )}
                  style={{ width: `${Math.min(100, (data.volatility / 100) * 100)}%` }}
                />
              </div>
            )}

            {/* Volume Indicator */}
            {!data.isFutureWithoutData && data.volume !== undefined && (viewMode === 'day' || viewMode === 'week') && (
              <div className={cn(
                "flex items-center text-muted-foreground",
                viewMode === 'day' ? "text-sm" : "text-xs"
              )}>
                <Activity className={cn("mr-1", viewMode === 'day' ? "w-4 h-4" : "w-3 h-3")} />
                <span>{(data.volume / 1000).toFixed(0)}K</span>
              </div>
            )}

            {/* Detailed metrics for day view */}
            {viewMode === 'day' && !data.isFutureWithoutData && (
              <div className="mt-4 space-y-2 text-sm">
                {data.high && data.low && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Range:</span>
                    <span>${data.low.toLocaleString()} - ${data.high.toLocaleString()}</span>
                  </div>
                )}
                {data.volatility && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Volatility:</span>
                    <span>{data.volatility.toFixed(2)}%</span>
                  </div>
                )}
              </div>
            )}

            {/* Today indicator */}
            {data.isToday && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full shadow-glow" />
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          {formatTooltipData()}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};