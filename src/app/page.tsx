'use client';

import React, { useState } from 'react';
import type { UploadedImage, ProgressState } from '@/types/conversion';
import ImageUploader from '@/components/ImageUploader';
import MarkdownOutput from '@/components/MarkdownOutput';
import ConversionProgress from '@/components/ConversionProgress';
import ModelSelector from '@/components/ModelSelector';
import InfoBox from '@/components/InfoBox';
import CostTimeSummary from '@/components/CostTimeSummary';
import { getDefaultModel } from '@/lib/config';

// Get default model once at module level
const defaultModel = getDefaultModel();

interface UsageData {
  inputTokens: number;
  outputTokens: number;
  inputCost: number;
  outputCost: number;
  totalCost: number;
  formattedCost: string;
  durationMs: number; // Time taken to process in milliseconds
}

export default function ImageToMarkdown() {
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [markdown, setMarkdown] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [progress, setProgress] = useState<ProgressState>({
    current: 0,
    total: 0,
  });
  const [selectedModel, setSelectedModel] = useState<string>(
    defaultModel.model
  );
  const [selectedProvider, setSelectedProvider] = useState<string>(
    defaultModel.provider
  );
  const [costData, setCostData] = useState<UsageData[]>([]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      files.sort((a, b) =>
        a.name.localeCompare(b.name, undefined, {
          numeric: true,
          sensitivity: 'base',
        })
      );

      const imagePromises = files.map((file) => {
        return new Promise<UploadedImage>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve({
              file: file,
              preview: reader.result as string,
              name: file.name,
            });
          };
          reader.readAsDataURL(file);
        });
      });

      Promise.all(imagePromises).then((loadedImages) => {
        setImages(loadedImages);
        setError('');
        setMarkdown('');
        setCostData([]);
      });
    }
  };

  const handleModelChange = (modelId: string, provider: string) => {
    setSelectedModel(modelId);
    setSelectedProvider(provider);
  };

  const convertToMarkdown = async () => {
    if (images.length === 0) return;

    // TODO: add a confirmation dialog to informs the user that the current markdown will be lost - action buttons?: copy, download, cancel, continue

    console.log('[Conversion] Starting conversion process', {
      imageCount: images.length,
      provider: selectedProvider,
      model: selectedModel,
    });

    setLoading(true);
    setError('');
    setMarkdown('');
    setProgress({ current: 0, total: images.length });
    setCostData([]);

    let combinedMarkdown = '';
    const newCostData: UsageData[] = [];

    try {
      for (let i = 0; i < images.length; i++) {
        const imageData = images[i];
        const startTime = performance.now(); // Start timing

        console.log(
          `[Conversion] Processing image ${i + 1}/${images.length}:`,
          imageData.name
        );
        setProgress({ current: i + 1, total: images.length });

        try {
          const base64Data = imageData.preview.split(',')[1];
          const mediaType = imageData.file.type;

          console.log(`[Conversion] Preparing request for image ${i + 1}`, {
            mediaType,
            base64Length: base64Data.length,
            provider: selectedProvider,
            model: selectedModel,
          });

          // Call our secure backend API route with streaming
          const response = await fetch('/api/convert', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              provider: selectedProvider,
              model: selectedModel,
              image: base64Data,
              mediaType: mediaType,
            }),
          });

          console.log(`[Conversion] Response received for image ${i + 1}`, {
            status: response.status,
            ok: response.ok,
            headers: Object.fromEntries(response.headers.entries()),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(
              errorData.error || `Failed to process image ${i + 1}`
            );
          }

          // Handle streaming response
          const reader = response.body?.getReader();
          if (!reader) {
            throw new Error('No response body reader available');
          }

          const decoder = new TextDecoder();
          let imageMarkdown = '';
          let usageData: UsageData | null = null;
          let chunkCount = 0;

          console.log(
            `[Conversion] Starting to read stream for image ${i + 1}`
          );

          // Add page header before streaming starts
          if (combinedMarkdown) {
            combinedMarkdown += '\n\n---\n\n';
          }
          combinedMarkdown += `<!-- Page ${i + 1}: ${imageData.name} -->\n\n`;

          // Read streaming chunks
          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              console.log(`[Conversion] Stream ended for image ${i + 1}`, {
                totalChunks: chunkCount,
                markdownLength: imageMarkdown.length,
              });
              break;
            }

            chunkCount++;

            // Decode chunk - toTextStreamResponse() sends plain text
            const chunk = decoder.decode(value, { stream: true });

            // Check if this chunk contains usage data
            if (chunk.includes('__USAGE__:')) {
              console.log(
                `[Conversion] Usage data detected in chunk ${chunkCount} for image ${i + 1}`
              );
              const usageMatch = chunk.match(/__USAGE__:(.+)/);
              if (usageMatch) {
                try {
                  usageData = JSON.parse(usageMatch[1].trim());
                  console.log(
                    `[Conversion] Parsed usage data for image ${i + 1}:`,
                    usageData
                  );
                } catch (e) {
                  console.error('[Conversion] Failed to parse usage data:', e);
                }
                // Remove the usage marker from the markdown
                const contentBeforeUsage = chunk.split('__USAGE__:')[0];
                if (contentBeforeUsage) {
                  imageMarkdown += contentBeforeUsage;
                  setMarkdown(combinedMarkdown + imageMarkdown);
                }
              }
            } else if (chunk) {
              if (chunkCount % 10 === 0) {
                console.log(
                  `[Conversion] Chunk ${chunkCount} received for image ${i + 1}`,
                  {
                    chunkLength: chunk.length,
                    totalMarkdownLength: imageMarkdown.length,
                  }
                );
              }
              imageMarkdown += chunk;
              // Update markdown in real-time
              setMarkdown(combinedMarkdown + imageMarkdown);
            }
          }

          // Add completed markdown to combined result
          combinedMarkdown += imageMarkdown;

          // Calculate duration
          const endTime = performance.now();
          const durationMs = endTime - startTime;

          console.log(`[Conversion] Completed image ${i + 1}`, {
            markdownLength: imageMarkdown.length,
            hasUsageData: !!usageData,
            durationMs: durationMs.toFixed(2),
            durationSec: (durationMs / 1000).toFixed(2),
          });

          // Store usage data if available
          if (usageData) {
            // Add duration to usage data
            const usageWithDuration = {
              ...usageData,
              durationMs,
            };
            newCostData.push(usageWithDuration);
            setCostData([...newCostData]);
            console.log(`[Conversion] Cost data updated`, {
              imageIndex: i + 1,
              totalCostEntries: newCostData.length,
              duration: `${(durationMs / 1000).toFixed(2)}s`,
            });
          } else {
            console.warn(
              `[Conversion] No usage data received for image ${i + 1}`
            );
          }
        } catch (err) {
          const errorMessage =
            err instanceof Error ? err.message : 'Unknown error';
          console.error(`[Conversion] Error processing image ${i + 1}:`, err);
          setError(
            `Error processing image ${i + 1} (${imageData.name}): ${errorMessage}`
          );
          break;
        }
      }

      console.log('[Conversion] All images processed', {
        totalImages: images.length,
        successfulConversions: newCostData.length,
        totalMarkdownLength: combinedMarkdown.length,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('[Conversion] Fatal error:', err);
      setError(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
      setProgress({ current: 0, total: 0 });
      console.log('[Conversion] Conversion process finished');
    }
  };

  const downloadMarkdown = () => {
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'converted.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(markdown);
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const removeAllImages = () => {
    setImages([]);
    setError('');
    setProgress({ current: 0, total: 0 });
  };

  const moveImage = (index: number, direction: 'up' | 'down') => {
    const newImages = [...images];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex >= 0 && newIndex < images.length) {
      [newImages[index], newImages[newIndex]] = [
        newImages[newIndex],
        newImages[index],
      ];
      setImages(newImages);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-8 text-gray-700 dark:text-gray-200">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-100 mb-2">
            Image to Markdown Converter
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Upload an image of a book page or document to convert it to markdown
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <div className="mb-4">
              <ModelSelector
                selectedModel={selectedModel}
                onModelChange={handleModelChange}
                disabled={loading}
              />
            </div>

            <ImageUploader
              images={images}
              onImageUpload={handleImageUpload}
              onRemoveImage={removeImage}
              onMoveImage={moveImage}
              onClearAllImage={removeAllImages}
            />

            <div className="mt-4">
              <ConversionProgress
                loading={loading}
                progress={progress}
                imageCount={images.length}
                onConvert={convertToMarkdown}
                disabled={images.length === 0}
              />
            </div>

            {error && (
              <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
                {error}
              </div>
            )}
          </div>

          <InfoBox />
        </div>

        <div className="mt-4">
          <MarkdownOutput
            markdown={markdown}
            onCopy={copyToClipboard}
            onDownload={downloadMarkdown}
          />
        </div>

        <CostTimeSummary costData={costData} isLoading={loading} />
      </div>
    </div>
  );
}
