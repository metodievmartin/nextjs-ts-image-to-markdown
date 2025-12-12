'use client';

import React from 'react';
import { getAllModels } from '@/lib/config';
import type { ModelOption } from '@/types/conversion';

interface ModelSelectorProps {
  selectedModel: string;
  onModelChange: (modelId: string, provider: string) => void;
  disabled?: boolean;
}

export default function ModelSelector({
  selectedModel,
  onModelChange,
  disabled = false,
}: ModelSelectorProps) {
  const allModels = getAllModels();

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedValue = e.target.value;

    // Find which provider this model belongs to
    for (const { provider, models } of allModels) {
      const model = models.find((m) => m.id === selectedValue);
      if (model) {
        onModelChange(model.id, provider);
        break;
      }
    }
  };

  const formatCost = (cost: number): string => {
    // Show at least 5 significant digits
    if (cost < 0.001) {
      return cost.toFixed(5);
    } else if (cost < 0.01) {
      return cost.toFixed(4);
    } else if (cost < 0.1) {
      return cost.toFixed(3);
    } else {
      return cost.toFixed(2);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <label
        htmlFor="model-selector"
        className="block text-lg font-semibold mb-3 text-gray-800 dark:text-gray-100"
      >
        Select AI Model
      </label>

      <select
        id="model-selector"
        value={selectedModel}
        onChange={handleChange}
        disabled={disabled}
        className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 text-sm dark:text-gray-200 focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:outline-none disabled:bg-gray-100 dark:disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
        aria-label="Select AI model for conversion"
      >
        {allModels.map(({ provider, models }) => (
          <optgroup key={provider} label={provider.toUpperCase()}>
            {models.map((model: ModelOption) => (
              <option key={model.id} value={model.id}>
                {model.displayName} - {model.category} - $
                {formatCost(model.costPer1kTokens.input)} / $
                {formatCost(model.costPer1kTokens.output)} per 1k tokens
              </option>
            ))}
          </optgroup>
        ))}
      </select>

      {!disabled && (
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          Pricing shown as input / output cost per 1,000 tokens
        </p>
      )}
    </div>
  );
}
