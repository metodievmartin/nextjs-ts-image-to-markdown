'use client';

import React from 'react';
import { FileText, Download } from 'lucide-react';

interface MarkdownOutputProps {
  markdown: string;
  onCopy: () => void;
  onDownload: () => void;
}

export default function MarkdownOutput({
  markdown,
  onCopy,
  onDownload
}: MarkdownOutputProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Markdown Output
        </h2>
        {markdown && (
          <div className="flex gap-2">
            <button
              onClick={onCopy}
              className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
              aria-label="Copy markdown to clipboard"
            >
              Copy
            </button>
            <button
              onClick={onDownload}
              className="px-3 py-1 text-sm bg-indigo-100 dark:bg-indigo-900/40 hover:bg-indigo-200 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 rounded-lg transition-colors flex items-center gap-1"
              aria-label="Download markdown file"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
          </div>
        )}
      </div>

      <textarea
        value={markdown}
        readOnly
        placeholder="Converted markdown will appear here..."
        className="w-full h-96 p-4 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-gray-200 rounded-lg font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 dark:placeholder-gray-500"
        aria-label="Markdown output"
      />
    </div>
  );
}
