import React, { useState } from 'react';
import { useQRScanner } from 'qr-chunker';
import QRScannerCamera from './QRScannerCamera';

function parseNumberInputToUint8Array(input: string): Uint8Array {
  const numbers = input
    .split(',')
    .map(s => s.trim())
    .filter(s => s.length > 0)
    .map(n => {
      const val = Number(n);
      if (isNaN(val) || val < 0 || val > 255) {
        throw new Error(`Invalid byte value: ${n}`);
      }
      return val;
    });

  return new Uint8Array(numbers);
}

const QRScanner = () => {
  const [scanInput, setScanInput] = useState<string>('');
  const {
    processScannedData,
    getProgress,
    getCompletedData,
    scannedChunks,
    completedSessions,
    reset,
  } = useQRScanner();

  const handleScan = (input: Uint8Array): void => {
    const result = processScannedData(input);
    if (result) {
      setScanInput('');
      console.log('Scanned chunk:', result);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-4">QR Code Scanner</h2>

      <div className="mb-4">
        <QRScannerCamera onScan={handleScan} />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">
          Scan QR Code (paste compact format):
        </label>
        <textarea
          value={scanInput}
          onChange={e => setScanInput(e.target.value)}
          placeholder="Paste QR code data here (format: 81,82,67,72,1,54,76,52,73,...)"
          className="w-full p-2 border border-gray-300 rounded"
          rows={3}
        />
      </div>

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => handleScan(parseNumberInputToUint8Array(scanInput))}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
        >
          Process Scan
        </button>
        <button
          onClick={reset}
          className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
        >
          Reset
        </button>
      </div>

      {Object.keys(scannedChunks).length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-3">Scanning Progress:</h3>
          {Object.keys(scannedChunks).map(sessionId => {
            const progress = getProgress(sessionId);
            const completedData = getCompletedData(sessionId);

            return (
              <div
                key={sessionId}
                className="border border-gray-200 rounded p-4 mb-4"
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">Session: {sessionId}</span>
                  <span className="text-sm text-gray-600">
                    {progress.collected}/{progress.total} chunks
                  </span>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${(progress.collected / progress.total) * 100}%`,
                    }}
                  ></div>
                </div>

                {progress.complete && (
                  <div className="mt-2 p-2 bg-green-100 rounded">
                    <p className="text-green-800 font-semibold">✓ Complete!</p>
                    <p className="text-sm text-green-700">
                      Reconstructed {completedData?.length} bytes
                    </p>
                    {completedData && (
                      <details className="mt-2">
                        <summary className="cursor-pointer text-sm text-green-600">
                          View reconstructed data
                        </summary>
                        <pre className="mt-2 p-2 bg-white border rounded text-xs overflow-x-auto">
                          {new TextDecoder().decode(completedData)}
                        </pre>
                      </details>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default QRScanner;
