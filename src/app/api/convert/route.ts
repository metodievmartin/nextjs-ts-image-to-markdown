import { NextRequest } from 'next/server';
import { streamText } from 'ai';
import { getAIModel } from '@/lib/ai-providers';
import { SYSTEM_PROMPT } from '@/config/constants';

interface ConvertRequest {
  provider: string;
  model: string;
  image: string; // base64 without data URL prefix
  mediaType: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: ConvertRequest = await request.json();
    const { provider, model, image, mediaType } = body;

    // Get system prompt from config
    // const systemPrompt = require('@/config/models.json').systemPrompt;
    const systemPrompt = SYSTEM_PROMPT;

    // Get AI model instance from registry
    const aiModel = getAIModel(provider, model);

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

    // Return streaming response
    return result.toTextStreamResponse();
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
