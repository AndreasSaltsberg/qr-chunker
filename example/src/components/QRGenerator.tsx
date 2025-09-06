import { useState } from 'react';
import { QRChunk, useQRGenerator } from 'qr-chunker';
import QRCodeDisplay from './QRCodeDisplay';

const EXAMPLE_JSON = [
  {
    employee: {
      id: 'E00001',
      name: 'Bryan Smith',
      position: 'Chemical engineer',
      department: {
        id: 'D080',
        name: 'Incentivize',
        manager: {
          id: 'M2858',
          name: 'Rebecca Andrews',
          contact: {
            email: 'amanda52@example.net',
            phone: '815-823-1247x52270',
          },
        },
      },
      projects: [
        {
          projectId: 'P5216',
          projectName: 'Multi-tiered discrete Internet solution',
          startDate: '2025-05-25',
          tasks: [
            {
              taskId: 'T522',
              title: 'Evolve Best-Of-Breed E-Tailers',
              status: 'In Progress',
              details: {
                hoursSpent: 41,
                technologiesUsed: ['Python', 'SQL'],
                expectedCompletion: '2025-09-11',
              },
            },
            {
              taskId: 'T405',
              title: 'Empower Cross-Media Users',
              status: 'In Progress',
              details: {
                hoursSpent: 41,
                technologiesUsed: [
                  'PyTorch',
                  'JavaScript',
                  'Python',
                  'Scikit-learn',
                ],
                expectedCompletion: '2025-08-17',
              },
            },
          ],
        },
      ],
    },
  },
];

const QRGenerator = () => {
  const [payload, setPayload] = useState<string>(
    'Hello World! This is a test payload that will be chunked into multiple QR codes.'
  );
  const [numChunks, setNumChunks] = useState<number>(3);
  const [qrCodes, setQrCodes] = useState<QRChunk[]>([]);
  const { generateQRCodes } = useQRGenerator();

  const handleGenerate = (): void => {
    const codes = generateQRCodes(JSON.stringify(EXAMPLE_JSON), numChunks);
    console.log('Payload size in bytes: ' + payload.length);
    codes.map(c =>
      console.log(
        `Chunk ${c.index + 1}/${c.total} size: ${c.payload.length} bytes`
      )
    );
    const totalSize = codes.reduce((acc, c) => acc + c.payload.length, 0);
    console.log('Total size of all chunks payloads: ' + totalSize + ' bytes');
    setQrCodes(codes);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-4">QR Code Generator</h2>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Payload:</label>
        <textarea
          value={payload}
          onChange={e => setPayload(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded"
          rows={3}
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">
          Number of Chunks:
        </label>
        <input
          type="number"
          min="1"
          max="10"
          value={numChunks}
          onChange={e => setNumChunks(parseInt(e.target.value) || 1)}
          className="w-20 p-2 border border-gray-300 rounded"
        />
      </div>

      <button
        onClick={handleGenerate}
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
      >
        Generate QR Codes
      </button>

      {qrCodes.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-3">Generated QR Codes:</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {qrCodes.map((qr, index) => (
              <div key={index} className="text-center">
                <QRCodeDisplay data={qr.payload} size={150} />
                <p className="mt-2 text-sm text-gray-600">
                  Chunk {qr.index + 1}/{qr.total}
                </p>
                <p className="text-xs text-gray-500">ID: {qr.id}</p>
                <details className="mt-1">
                  <summary className="text-xs text-blue-600 cursor-pointer">
                    View compact format
                  </summary>
                  <pre className="mt-1 p-2 bg-gray-100 rounded text-xs break-all text-wrap">
                    {Array.from(qr.payload)
                      .map(b => b.toString())
                      .join(',')}
                  </pre>
                </details>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default QRGenerator;
