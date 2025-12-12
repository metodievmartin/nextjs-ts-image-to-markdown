import React from 'react';

export default function InfoBox() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h3 className="text-lg font-semibold mb-3">Tips for Best Results</h3>
      <ul className="space-y-2 text-gray-700 dark:text-gray-300">
        <li className="flex items-start gap-2">
          <span className="text-indigo-600 dark:text-indigo-400 mt-1">•</span>
          <span>
            Name your files with numbers (e.g., page_01.jpg, page_02.jpg) for
            automatic sorting
          </span>
        </li>
        <li className="flex items-start gap-2">
          <span className="text-indigo-600 dark:text-indigo-400 mt-1">•</span>
          <span>
            Use the up/down arrows to reorder images before converting
          </span>
        </li>
        <li className="flex items-start gap-2">
          <span className="text-indigo-600 dark:text-indigo-400 mt-1">•</span>
          <span>Images are processed sequentially - order is guaranteed</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="text-indigo-600 dark:text-indigo-400 mt-1">•</span>
          <span>Use clear, well-lit images with high resolution</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="text-indigo-600 dark:text-indigo-400 mt-1">•</span>
          <span>Page separators (---) are added between each image</span>
        </li>
      </ul>
    </div>
  );
}
