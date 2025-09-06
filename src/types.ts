export interface QRChunk {
  id: string;
  index: number;
  total: number;
  payload: Uint8Array;
  data: Uint8Array;
}

export interface ScannedChunk {
  data: Uint8Array;
  total: number;
}

export interface ScanResult {
  sessionId: string;
  chunkIndex: number;
  totalChunks: number;
  chunksCollected: number;
}

export interface ScanProgress {
  collected: number;
  total: number;
  complete: boolean;
}

export type PayloadInput = string | ArrayBuffer | Uint8Array | object;
