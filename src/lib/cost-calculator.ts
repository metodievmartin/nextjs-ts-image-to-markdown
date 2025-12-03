import modelsConfig from '@/config/models.json';
import type { ModelOption } from '@/types/conversion';

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  totalTokens?: number;
}

export interface CostCalculation {
  inputCost: number;
  outputCost: number;
  totalCost: number;
  inputTokens: number;
  outputTokens: number;
}

/**
 * Calculate the cost of a conversion based on token usage
 */
export function calculateCost(
  provider: string,
  modelId: string,
  usage: TokenUsage
): CostCalculation {
  // Find the model configuration
  const providerConfig =
    modelsConfig.providers[provider as keyof typeof modelsConfig.providers];

  if (!providerConfig) {
    throw new Error(`Provider not found: ${provider}`);
  }

  const model = providerConfig.models.find(
    (m: ModelOption) => m.id === modelId
  );

  if (!model) {
    throw new Error(`Model not found: ${modelId}`);
  }

  // Calculate costs (prices are per 1k tokens)
  const inputCost = (usage.inputTokens / 1000) * model.costPer1kTokens.input;
  const outputCost = (usage.outputTokens / 1000) * model.costPer1kTokens.output;
  const totalCost = inputCost + outputCost;

  return {
    inputCost,
    outputCost,
    totalCost,
    inputTokens: usage.inputTokens,
    outputTokens: usage.outputTokens,
  };
}

/**
 * Format cost as a currency string
 */
export function formatCost(cost: number): string {
  if (cost < 0.01) {
    // For very small amounts, show more decimal places
    return `${cost.toFixed(6)}`;
  } else if (cost < 1) {
    return `${cost.toFixed(4)}`;
  } else {
    return `${cost.toFixed(2)}`;
  }
}

/**
 * Get a summary of costs
 */
export function getCostSummary(calculations: CostCalculation[]): {
  totalCost: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  averageCostPerImage: number;
} {
  const totalCost = calculations.reduce((sum, calc) => sum + calc.totalCost, 0);
  const totalInputTokens = calculations.reduce(
    (sum, calc) => sum + calc.inputTokens,
    0
  );
  const totalOutputTokens = calculations.reduce(
    (sum, calc) => sum + calc.outputTokens,
    0
  );
  const averageCostPerImage =
    calculations.length > 0 ? totalCost / calculations.length : 0;

  return {
    totalCost,
    totalInputTokens,
    totalOutputTokens,
    averageCostPerImage,
  };
}
