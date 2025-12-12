'use client';

import React from 'react';
import { Loader2, FileText } from 'lucide-react';
import type { ProgressState } from '@/types/conversion';

interface ConversionProgressProps {
  loading: boolean;
  progress: ProgressState;
  imageCount: number;
  onConvert: () => void;
  disabled?: boolean;
}

export default function ConversionProgress({
  loading,
  progress,
  imageCount,
  onConvert,
  disabled = false,
}: ConversionProgressProps) {
  return (
    <button
      onClick={onConvert}
      disabled={disabled || loading}
      className="w-full bg-indigo-600 dark:bg-indigo-500 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 dark:hover:bg-indigo-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 cursor-pointer"
      aria-label={
        loading
          ? `Processing image ${progress.current} of ${progress.total}`
          : `Convert ${imageCount} images to markdown`
      }
    >
      {loading ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" />
          Processing {progress.current} of {progress.total}...
        </>
      ) : (
        <>
          <FileText className="w-5 h-5" />
          Convert {imageCount} Image{imageCount !== 1 ? 's' : ''} to Markdown
        </>
      )}
    </button>
  );
}
