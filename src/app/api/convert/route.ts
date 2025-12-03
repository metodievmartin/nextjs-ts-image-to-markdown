import { NextRequest } from 'next/server';
import { streamText } from 'ai';
import { getAIModel } from '@/lib/ai-providers';
import { SYSTEM_PROMPT } from '@/config/constants';
import { calculateCost, formatCost } from '@/lib/cost-calculator';

interface ConvertRequest {
  provider: string;
  model: string;
  image: string; // base64 without data URL prefix
  mediaType: string;
}

export async function POST(request: NextRequest) {
  try {
    console.log('[API] Received conversion request');
    const body: ConvertRequest = await request.json();
    const { provider, model, image, mediaType } = body;

    console.log('[API] Request details:', {
      provider,
      model,
      mediaType,
      imageSize: image.length,
    });

    // Get system prompt from config
    // const systemPrompt = require('@/config/models.json').systemPrompt;
    const systemPrompt = SYSTEM_PROMPT;

    console.log('[API] Getting AI model instance');
    // Get AI model instance from registry
    const aiModel = getAIModel(provider, model);

    console.log('[API] Starting streamText call');
    // Stream the conversion result
    const result = streamText({
      model: aiModel,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              image: `data:${mediaType};base64,${image}`,
            },
            {
              type: 'text',
              text: systemPrompt,
            },
          ],
        },
      ],
    });

    console.log('[API] streamText call initiated, creating response stream');

    // Create a custom streaming response that includes usage data
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          console.log('[API] Starting to stream text content');
          let chunkCount = 0;

          // Stream the text content
          const textStream = result.textStream;
          for await (const chunk of textStream) {
            chunkCount++;
            if (chunkCount % 10 === 0) {
              console.log(`[API] Streamed ${chunkCount} chunks`);
            }
            controller.enqueue(encoder.encode(chunk));
          }

          console.log('[API] Text streaming completed', { totalChunks: chunkCount });
          console.log('[API] Fetching usage data');

          // After streaming completes, get usage data and send it as a special marker
          const usage = await result.usage;

          console.log('[API] Usage data received:', usage);

          if (usage) {
            console.log('[API] Calculating cost');
            const costData = calculateCost(provider, model, {
              inputTokens: usage.inputTokens || 0,
              outputTokens: usage.outputTokens || 0,
            });

            console.log('[API] Cost calculated:', costData);

            // Send usage data as a JSON line at the end with a special prefix
            const usageMessage = `\n__USAGE__:${JSON.stringify({
              inputTokens: usage.inputTokens || 0,
              outputTokens: usage.outputTokens || 0,
              inputCost: costData.inputCost,
              outputCost: costData.outputCost,
              totalCost: costData.totalCost,
              formattedCost: formatCost(costData.totalCost),
            })}\n`;

            console.log('[API] Sending usage data to client');
            controller.enqueue(encoder.encode(usageMessage));
          } else {
            console.warn('[API] No usage data available');
          }

          console.log('[API] Closing stream');
          controller.close();
        } catch (error) {
          console.error('[API] Stream error:', error);
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    });
  } catch (error) {
    console.error('API route error:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';

    return new Response(
      JSON.stringify({
        success: false,
        error: `Server error: ${errorMessage}`,
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
