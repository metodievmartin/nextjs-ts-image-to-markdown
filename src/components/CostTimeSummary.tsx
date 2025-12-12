'use client';

import React, { useEffect, useState } from 'react';
import {
  Clock,
  Coins,
  ArrowDownUp,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface UsageData {
  inputTokens: number;
  outputTokens: number;
  inputCost: number;
  outputCost: number;
  totalCost: number;
  formattedCost: string;
  durationMs: number;
}

interface CostTimeSummaryProps {
  costData: UsageData[];
  isVisible?: boolean;
  isLoading?: boolean;
}

const formatDuration = (ms: number): string => {
  if (ms < 1000) {
    return `${ms.toFixed(0)}ms`;
  } else if (ms < 60000) {
    return `${(ms / 1000).toFixed(1)}s`;
  } else {
    const minutes = Math.floor(ms / 60000);
    const seconds = ((ms % 60000) / 1000).toFixed(0);
    return `${minutes}m ${seconds}s`;
  }
};

export default function CostTimeSummary({
  costData,
  isVisible = true,
  isLoading = false,
}: CostTimeSummaryProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [liveTimer, setLiveTimer] = useState(0);
  const startTimeRef = React.useRef<number>(0);

  // Live timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isLoading) {
      // Only set start time if we're just starting (not already running)
      if (startTimeRef.current === 0) {
        startTimeRef.current = Date.now();
      }

      interval = setInterval(() => {
        setLiveTimer(Date.now() - startTimeRef.current);
      }, 100); // Update every 100ms
    } else {
      // Reset timer when done
      startTimeRef.current = 0;
      if (costData.length === 0) {
        setLiveTimer(0);
      }
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isLoading, costData.length]);

  if (!isVisible) return null;

  const hasData = costData.length > 0;
  const totalCost = hasData
    ? costData.reduce((sum, cost) => sum + cost.totalCost, 0)
    : 0;
  const totalDuration = hasData
    ? costData.reduce((sum, cost) => sum + cost.durationMs, 0)
    : 0;
  const totalInputTokens = hasData
    ? costData.reduce((sum, cost) => sum + cost.inputTokens, 0)
    : 0;
  const totalOutputTokens = hasData
    ? costData.reduce((sum, cost) => sum + cost.outputTokens, 0)
    : 0;

  // Use live timer when loading, otherwise use actual duration
  const displayDuration = isLoading ? liveTimer : totalDuration;

  return (
    <div className="mt-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between mb-3 rounded-t-lg transition-colors cursor-pointer group"
      >
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold">Cost & Time Summary</h3>
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors" />
          )}
          {hasData && (
            <span className="text-xs text-gray-500 dark:text-gray-400 font-normal">
              ({costData.length} {costData.length === 1 ? 'image' : 'images'})
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-8 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3 h-3" />
            <span>Duration</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ArrowDownUp className="w-3 h-3" />
            <span>Tokens (In/Out)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Coins className="w-3 h-3" />
            <span>Cost</span>
          </div>
        </div>
      </button>
      <div className="space-y-2">
        {hasData ? (
          <>
            <div
              className={`overflow-hidden transition-all duration-400 ease-in-out ${
                isExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="space-y-2 mb-2">
                {costData.map((cost, index) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between text-sm pb-2 ${
                      index < costData.length - 1 ? 'border-b dark:border-gray-700' : ''
                    }`}
                  >
                    <span className="text-gray-600 dark:text-gray-400 w-20">
                      Image {index + 1}
                    </span>
                    <div className="flex-1 flex items-center justify-end gap-3">
                      <div className="flex items-center gap-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2.5 py-1 rounded-full">
                        <Clock className="w-3.5 h-3.5" />
                        <span className="text-xs font-medium">
                          {formatDuration(cost.durationMs)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-2.5 py-1 rounded-full">
                        <ArrowDownUp className="w-3.5 h-3.5" />
                        <span className="text-xs font-medium">
                          {cost.inputTokens} / {cost.outputTokens}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2.5 py-1 rounded-full">
                        <Coins className="w-3.5 h-3.5" />
                        <span className="text-xs font-medium font-mono">
                          ${cost.formattedCost}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between pt-3 mt-1 border-t-2 border-gray-300 dark:border-gray-600 bg-gradient-to-r from-gray-50 to-white dark:from-gray-700 dark:to-gray-800 -mx-4 px-4 py-3 rounded-b-lg">
              <span className="text-base font-bold text-gray-800 dark:text-gray-100 w-20">
                Total
              </span>
              <div className="flex-1 flex items-center justify-end gap-3">
                <div
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full shadow-sm ${
                    isLoading
                      ? 'bg-blue-500 text-white animate-pulse'
                      : 'bg-blue-200 dark:bg-blue-800 text-gray-800 dark:text-blue-100'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  <span className="text-sm font-semibold">
                    {formatDuration(displayDuration)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 bg-purple-200 dark:bg-purple-800 text-gray-800 dark:text-purple-100 px-3 py-1.5 rounded-full shadow-sm">
                  <ArrowDownUp className="w-4 h-4" />
                  <span className="text-sm font-semibold">
                    {totalInputTokens} / {totalOutputTokens}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 bg-green-200 dark:bg-green-800 text-gray-800 dark:text-green-100 px-3 py-1.5 rounded-full shadow-sm">
                  <Coins className="w-4 h-4" />
                  <span className="text-sm font-semibold font-mono">
                    ${totalCost.toFixed(6)}
                  </span>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-between pt-3 mt-1 border-t-2 border-gray-300 dark:border-gray-600 bg-gradient-to-r from-gray-50 to-white dark:from-gray-700 dark:to-gray-800 -mx-4 px-4 py-3 rounded-b-lg">
            <span className="text-base font-bold text-gray-800 dark:text-gray-100 w-20">
              Total
            </span>
            <div className="flex-1 flex items-center justify-end gap-3">
              <div
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full shadow-sm transition-colors ${
                  isLoading
                    ? 'bg-blue-500 text-white animate-pulse'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span className="text-sm font-semibold">
                  {formatDuration(displayDuration)}
                </span>
              </div>
              <div className="flex items-center gap-1.5 bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 px-3 py-1.5 rounded-full shadow-sm">
                <ArrowDownUp className="w-4 h-4" />
                <span className="text-sm font-semibold">0 / 0</span>
              </div>
              <div className="flex items-center gap-1.5 bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 px-3 py-1.5 rounded-full shadow-sm">
                <Coins className="w-4 h-4" />
                <span className="text-sm font-semibold font-mono">
                  $0.000000
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
