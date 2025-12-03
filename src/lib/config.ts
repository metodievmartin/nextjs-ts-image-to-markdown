import modelsConfig from '@/config/models.json';
import type { ModelOption } from '@/types/conversion';

/**
 * Get all available models across all providers
 */
export function getAllModels(): Array<{
  provider: string;
  models: ModelOption[];
}> {
  return Object.entries(modelsConfig.providers).map(([provider, data]: [string, any]) => ({
    provider,
    models: data.models as ModelOption[],
  }));
}

/**
 * Get provider configuration by name (for API key lookup)
 */
export function getProviderConfig(providerName: string): { apiKeyEnvVar: string } {
  const config = modelsConfig.providers[providerName as keyof typeof modelsConfig.providers];

  if (!config) {
    throw new Error(`Provider configuration not found: ${providerName}`);
  }

  return {
    apiKeyEnvVar: config.apiKeyEnvVar,
  };
}
