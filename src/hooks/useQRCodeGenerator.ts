import { useCallback } from 'react';
import { PayloadInput, QRChunk } from '../types';
import { chunkData, createQRPayload, generateSessionId } from '../utils';

interface UseQRGeneratorReturn {
  generateQRCodes: (payload: PayloadInput, numChunks: number) => QRChunk[];
}

export const useQRGenerator = (): UseQRGeneratorReturn => {
  const generateQRCodes = useCallback(
    (payload: PayloadInput, numChunks: number): QRChunk[] => {
      let data: Uint8Array;

      if (typeof payload === 'string') {
        data = new TextEncoder().encode(payload);
      } else if (payload instanceof ArrayBuffer) {
        data = new Uint8Array(payload);
      } else if (payload instanceof Uint8Array) {
        data = payload;
      } else {
        data = new TextEncoder().encode(JSON.stringify(payload));
      }

      const chunks = chunkData(data, numChunks);
      const sessionId = generateSessionId();

      return chunks.map(
        (chunk, index): QRChunk => ({
          id: sessionId,
          index: index,
          total: numChunks,
          payload: createQRPayload(chunk, index, numChunks, sessionId),
          data: chunk,
        })
      );
    },
    []
  );

  return { generateQRCodes };
};
