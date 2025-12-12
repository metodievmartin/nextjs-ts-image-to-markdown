import { createAnthropic } from '@ai-sdk/anthropic';
import { createOpenAI } from '@ai-sdk/openai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createTogetherAI } from '@ai-sdk/togetherai';
import { getProviderConfig } from '@/lib/config';

/**
 * Registry of provider creation functions
 * Maps provider names to their create functions
 */
const PROVIDER_CREATORS = {
  anthropic: createAnthropic,
  openai: createOpenAI,
  google: createGoogleGenerativeAI,
  togetherai: createTogetherAI,
} as const;

/**
 * Type-safe provider names
 */
export type ProviderName = keyof typeof PROVIDER_CREATORS;

/**
 * Get AI model instance for the specified provider
 * Automatically reads API key from environment variable specified in config
 */
export function getAIModel(provider: string, model: string) {
  const createProvider = PROVIDER_CREATORS[provider as ProviderName];

  if (!createProvider) {
    throw new Error(
      `Unknown provider: ${provider}. Available providers: ${Object.keys(PROVIDER_CREATORS).join(', ')}`
    );
  }

  // Get provider config to find the correct API key environment variable
  const config = getProviderConfig(provider);
  const apiKey = process.env[config.apiKeyEnvVar];

  if (!apiKey) {
    throw new Error(
      `Missing API key: ${config.apiKeyEnvVar} environment variable is not set for provider '${provider}'`
    );
  }

  // Create provider instance with explicit API key
  const providerInstance = createProvider({ apiKey });

  // Return the model instance
  return providerInstance(model);
}

/**
 * Get list of available provider names
 */
export function getAvailableProviders(): string[] {
  return Object.keys(PROVIDER_CREATORS);
}
