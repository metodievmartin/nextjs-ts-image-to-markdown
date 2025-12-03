'use client';

import React, { useState } from 'react';
import type { UploadedImage, ProgressState } from '@/types/conversion';
import ImageUploader from '@/components/ImageUploader';
import MarkdownOutput from '@/components/MarkdownOutput';
import ConversionProgress from '@/components/ConversionProgress';
import ModelSelector from '@/components/ModelSelector';
import InfoBox from '@/components/InfoBox';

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
    'claude-haiku-4-5-20251001'
  );
  const [selectedProvider, setSelectedProvider] = useState<string>('anthropic');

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

    setLoading(true);
    setError('');
    setMarkdown('');
    setProgress({ current: 0, total: images.length });

    let combinedMarkdown = '';

    try {
      for (let i = 0; i < images.length; i++) {
        const imageData = images[i];
        setProgress({ current: i + 1, total: images.length });

        try {
          const base64Data = imageData.preview.split(',')[1];
          const mediaType = imageData.file.type;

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

          // Add page header before streaming starts
          if (combinedMarkdown) {
            combinedMarkdown += '\n\n---\n\n';
          }
          combinedMarkdown += `<!-- Page ${i + 1}: ${imageData.name} -->\n\n`;

          // Read streaming chunks
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            // Decode chunk - toTextStreamResponse() sends plain text
            const chunk = decoder.decode(value, { stream: true });

            // Simply append the text chunk (no special parsing needed)
            if (chunk) {
              imageMarkdown += chunk;
              // Update markdown in real-time
              setMarkdown(combinedMarkdown + imageMarkdown);
            }
          }

          // Add completed markdown to combined result
          combinedMarkdown += imageMarkdown;
        } catch (err) {
          const errorMessage =
            err instanceof Error ? err.message : 'Unknown error';
          setError(
            `Error processing image ${i + 1} (${imageData.name}): ${errorMessage}`
          );
          break;
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
      setProgress({ current: 0, total: 0 });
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8 text-gray-700">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Image to Markdown Converter
          </h1>
          <p className="text-gray-600">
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
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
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
      </div>
    </div>
  );
}
