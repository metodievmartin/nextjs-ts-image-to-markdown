'use client';

import React from 'react';
import { Upload, X, ChevronUp, ChevronDown } from 'lucide-react';
import type { UploadedImage } from '@/types/conversion';

interface ImageUploaderProps {
  images: UploadedImage[];
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: (index: number) => void;
  onMoveImage: (index: number, direction: 'up' | 'down') => void;
  onClearAllImage: () => void;
}

export default function ImageUploader({
  images,
  onImageUpload,
  onRemoveImage,
  onMoveImage,
  onClearAllImage,
}: ImageUploaderProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <div className="flex flex-row justify-between items-center">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Upload className="w-5 h-5" />
          Upload Images ({images.length})
        </h2>
        <button className="cursor-pointer" onClick={onClearAllImage}>
          Clear All
        </button>
      </div>

      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-indigo-500 dark:hover:border-indigo-400 transition-colors mb-4">
        <div className="flex flex-col items-center justify-center">
          <Upload className="w-8 h-8 text-gray-400 dark:text-gray-500 mb-2" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Click to upload multiple images
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            PNG, JPG, WEBP (sorted by filename)
          </p>
        </div>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={onImageUpload}
          className="hidden"
        />
      </label>

      {images.length > 0 && (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {images.map((img, index) => (
            <div
              key={index}
              className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-700 rounded-lg"
            >
              <img
                src={img.preview}
                alt={img.name}
                className="w-16 h-16 object-cover rounded"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate">
                  {index + 1}. {img.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {(img.file.size / 1024).toFixed(1)} KB
                </p>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => onMoveImage(index, 'up')}
                  disabled={index === 0}
                  className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Move image up"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onMoveImage(index, 'down')}
                  disabled={index === images.length - 1}
                  className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Move image down"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onRemoveImage(index)}
                  className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 rounded"
                  aria-label="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
