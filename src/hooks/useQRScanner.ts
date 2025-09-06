import { useState } from 'react';
import { ScannedChunk, ScanProgress, ScanResult } from '../types';
import { validateAndParseQRBytes } from '../utils';

interface UseQRScannerReturn {
  processScannedData: (qrData: Uint8Array) => ScanResult | null;
  getProgress: (sessionId: string) => ScanProgress;
  getCompletedData: (sessionId: string) => Uint8Array | undefined;
  scannedChunks: Record<string, Record<number, ScannedChunk>>;
  completedSessions: Record<string, Uint8Array>;
  reset: () => void;
}

export const useQRScanner = (): UseQRScannerReturn => {
  const [scannedChunks, setScannedChunks] = useState<
    Record<string, Record<number, ScannedChunk>>
  >({});
  const [completedSessions, setCompletedSessions] = useState<
    Record<string, Uint8Array>
  >({});

  const processScannedData = (qrData: Uint8Array): ScanResult | null => {
    try {
      const { sessionId, index, total, chunk } =
        validateAndParseQRBytes(qrData);
      console.log(
        `Processing chunk ${index + 1}/${total} for session ${sessionId}`,
        chunk.length
      );
      setScannedChunks(prev => {
        const sessionChunks = prev[sessionId] || {};
        const updatedChunks = {
          ...sessionChunks,
          [index]: { data: chunk, total },
        };

        const newState = { ...prev, [sessionId]: updatedChunks };

        if (Object.keys(updatedChunks).length === total) {
          const sortedChunks: Uint8Array[] = [];
          for (let i = 0; i < total; i++) {
            if (updatedChunks[i]) {
              sortedChunks.push(updatedChunks[i].data);
            }
          }

          if (sortedChunks.length === total) {
            const totalLength = sortedChunks.reduce(
              (sum, chunk) => sum + chunk.length,
              0
            );
            const reconstructed = new Uint8Array(totalLength);
            let offset = 0;

            sortedChunks.forEach(chunk => {
              reconstructed.set(chunk, offset);
              offset += chunk.length;
            });

            setCompletedSessions(prevCompleted => ({
              ...prevCompleted,
              [sessionId]: reconstructed,
            }));
          }
        }

        return newState;
      });

      return {
        sessionId,
        chunkIndex: index,
        totalChunks: total,
        chunksCollected: Object.keys(scannedChunks[sessionId] || {}).length + 1,
      };
    } catch (error) {
      console.error('Invalid QR code data:', error);
      return null;
    }
  };

  const getProgress = (sessionId: string): ScanProgress => {
    const chunks = scannedChunks[sessionId];
    if (!chunks) return { collected: 0, total: 0, complete: false };

    const collected = Object.keys(chunks).length;
    const total = Object.values(chunks)[0]?.total || 0;
    const complete = collected === total;

    return { collected, total, complete };
  };

  const getCompletedData = (sessionId: string): Uint8Array | undefined => {
    return completedSessions[sessionId];
  };

  const reset = (): void => {
    setScannedChunks({});
    setCompletedSessions({});
  };

  return {
    processScannedData,
    getProgress,
    getCompletedData,
    scannedChunks,
    completedSessions,
    reset,
  };
};
