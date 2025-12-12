# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Image-to-markdown converter web app that uses AI vision models (Claude, GPT, Gemini) to transcribe book pages and documents into markdown format. Built with Next.js 16, React 19, and the Vercel AI SDK.

## Common Commands

```bash
npm run dev       # Start dev server on port 3001
npm run build     # Build for production
npm run lint      # Run ESLint
npm run format    # Format with Prettier
```

## Architecture

### Data Flow
1. User uploads images → converted to base64 data URLs in `page.tsx`
2. Frontend calls `/api/convert` with provider, model, and image data
3. API route (`src/app/api/convert/route.ts`) streams AI response back using Vercel AI SDK's `streamText`
4. Frontend parses streaming response, extracting markdown and usage data (marked with `__USAGE__:` prefix)
5. Cost calculated and displayed in `CostTimeSummary` component

### Key Files
- `src/config/models.json` - Model definitions, pricing, and API key environment variable names for each provider
- `src/config/constants.ts` - System prompt for image-to-markdown conversion
- `src/lib/ai-providers.ts` - Provider factory using `@ai-sdk/anthropic`, `@ai-sdk/openai`, `@ai-sdk/google`
- `src/lib/config.ts` - Model/provider config helpers
- `src/lib/cost-calculator.ts` - Token usage cost calculation

### Adding a New AI Provider
1. Add provider entry to `src/config/models.json` with `apiKeyEnvVar` and `models` array
2. Add provider creator to `PROVIDER_CREATORS` in `src/lib/ai-providers.ts`
3. Set the environment variable (e.g., `ANTHROPIC_API_KEY`)

### Environment Variables
Configure API keys based on which providers you want to use:
- `ANTHROPIC_API_KEY` - For Claude models
- `OPENAI_API_KEY` - For GPT models
- `GEMINI_API_KEY` - For Gemini models