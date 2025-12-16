# Image to Markdown

An experimental web app that converts images of book pages and documents into markdown using AI vision models. Upload
photos of pages, select a model, and get back clean, structured markdown streamed in real time.

This is an exploration/learning project for working with different AI vision models and the Vercel AI SDK. It is not
production-ready — some features are simplified or omitted (e.g. no authentication, no persistent storage, no input
validation beyond basics).

Built with Next.js 16, React 19, and the Vercel AI SDK.

### [Screenshot](docs/image-to-markdown-example.png)

## Features

- **Multi-provider AI support** — Claude, GPT-5, Gemini, and Llama (via Together AI)
- **Batch processing** — upload multiple images, convert them sequentially
- **Streaming output** — markdown appears in real time as the model generates it
- **Cost tracking** — per-image and total token usage with cost breakdown
- **Image management** — drag-and-drop upload, reorder, remove individual images
- **Dark mode** — persistent theme toggle with system preference detection
- **Export** — copy to clipboard or download as `.md` file

## Setup

### Prerequisites

- Node.js 20+
- At least one API key from a supported provider

### Installation

```bash
git clone git@github.com:metodievmartin/nextjs-ts-image-to-markdown.git
cd nextjs-ts-image-to-markdown
npm install
```

### Environment Variables

Copy the example env file and add your API keys:

```bash
cp .env.example .env.local
```

```env
ANTHROPIC_API_KEY=sk-ant-...       # Claude models
OPENAI_API_KEY=sk-...              # GPT-5 models
GEMINI_API_KEY=...                 # Gemini models
TOGETHER_AI_API_KEY=...            # Llama models (optional)
```

You only need keys for the providers you want to use.

### Running

```bash
npm run dev        # Dev server on http://localhost:3001
npm run build      # Production build
npm run lint       # ESLint
npm run format     # Prettier
```

## Usage

1. Upload one or more images (photos of book pages, documents, etc.)
2. Select a provider and model from the sidebar
3. Click "Convert to Markdown"
4. Watch the streamed output, then copy or download the result

Images are processed sequentially in the order shown. The app inserts page separators (`---`) and filename comments
between pages.

## Supported Models

| Provider    | Model                 | Category                 |
|-------------|-----------------------|--------------------------|
| Anthropic   | Claude 4.5 Haiku      | Fast & Economical        |
| Anthropic   | Claude 4.5 Sonnet     | Balanced                 |
| Anthropic   | Claude 4.5 Opus       | Highest Quality          |
| OpenAI      | GPT-5 Nano            | Ultra Fast & Economical  |
| OpenAI      | GPT-5 Mini            | Fast & Balanced          |
| Google      | Gemini 2.5 Flash      | Balanced Performance     |
| Google      | Gemini 2.5 Flash-Lite | Fast & Economical        |
| Together AI | Llama 3.2 Vision 11B  | Open Source - Economical |
| Together AI | Llama 3.2 Vision 90B  | Open Source - Premium    |

## Architecture

```
src/
├── app/
│   ├── api/convert/route.ts   # Streaming API endpoint
│   ├── layout.tsx             # Root layout with theme provider
│   └── page.tsx               # Main page (upload, convert, display)
├── components/
│   ├── ImageUploader.tsx      # Image upload and management
│   ├── ModelSelector.tsx      # Provider/model selection
│   ├── MarkdownOutput.tsx     # Result display with copy/download
│   ├── ConversionProgress.tsx # Progress indicator
│   ├── CostTimeSummary.tsx    # Token usage and cost breakdown
│   ├── InfoBox.tsx            # Usage tips
│   └── ThemeToggle.tsx        # Dark/light mode toggle
├── config/
│   ├── models.json            # Model definitions and pricing
│   └── constants.ts           # System prompt for conversion
├── lib/
│   ├── ai-providers.ts       # Provider factory (Vercel AI SDK)
│   ├── config.ts              # Model/provider config helpers
│   ├── cost-calculator.ts     # Token cost calculation
│   └── theme-context.tsx      # Theme state management
└── types/
    └── conversion.ts          # TypeScript type definitions
```

### Data Flow

1. Images are uploaded and converted to base64 data URLs on the client
2. For each image, the frontend POSTs to `/api/convert` with the provider, model, and image data
3. The API route uses Vercel AI SDK's `streamText` to stream the model's response
4. The client reads streamed chunks and appends them to the markdown output
5. Usage metadata (token counts) is sent at the end of each stream, prefixed with `__USAGE__:`
6. Cost is calculated from token counts and the model's pricing config

### Adding a New Provider

1. Add a provider entry to `src/config/models.json` with `apiKeyEnvVar` and `models` array
2. Add a provider creator to the `PROVIDER_CREATORS` map in `src/lib/ai-providers.ts`
3. Set the corresponding environment variable

## Tech Stack

- **Next.js 16** — App Router, API routes, server components
- **React 19** — Client components with hooks
- **Vercel AI SDK** — Streaming text generation across providers
- **Tailwind CSS 4** — Styling with dark mode support
- **TypeScript** — Strict mode
- **Lucide React** — Icons