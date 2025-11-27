import { anthropic } from '@ai-sdk/anthropic';
// Future providers can be imported here:
// import { openai } from '@ai-sdk/openai';
// import { google } from '@ai-sdk/google';

/**
 * Registry of AI providers
 * Add new providers here when needed
 */
export const AI_PROVIDERS = {
  anthropic: anthropic,
  // openai: openai,
  // gemini: google,
} as const;

/**
 * Type-safe provider names
 */
export type ProviderName = keyof typeof AI_PROVIDERS;

/**
 * Get AI model instance for the specified provider
 */
export function getAIModel(provider: string, model: string) {
  const providerFn = AI_PROVIDERS[provider as ProviderName];

  if (!providerFn) {
    throw new Error(`Unknown provider: ${provider}. Available providers: ${Object.keys(AI_PROVIDERS).join(', ')}`);
  }

  return providerFn(model);
}

/**
 * Get list of available provider names
 */
export function getAvailableProviders(): string[] {
  return Object.keys(AI_PROVIDERS);
}
