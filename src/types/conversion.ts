export type ImageStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface ImageItem {
  index: number;
  status: ImageStatus;
  markdown?: string;
  error?: string;
  retryCount: number;
}

export interface ConversionSession {
  sessionId: string;
  timestamp: number;
  provider: string;
  model: string;
  images: ImageItem[];
}

export interface ProgressState {
  current: number;
  total: number;
}

export interface UploadedImage {
  file: File;
  preview: string; // data URL
  name: string;
}
