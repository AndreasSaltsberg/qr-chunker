import React, { useState } from 'react';
import QRGenerator from './components/QRGenerator';
import QRScanner from './components/QRScanner';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'generator' | 'scanner'>(
    'generator'
  );

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
          Chunked QR Code Library Demo
        </h1>

        <div className="mb-6">
          <div className="flex justify-center">
            <div className="bg-white rounded-lg p-1 shadow">
              <button
                onClick={() => setActiveTab('generator')}
                className={`px-6 py-2 rounded ${
                  activeTab === 'generator'
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Generator
              </button>
              <button
                onClick={() => setActiveTab('scanner')}
                className={`px-6 py-2 rounded ${
                  activeTab === 'scanner'
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Scanner
              </button>
            </div>
          </div>
        </div>

        {activeTab === 'generator' && <QRGenerator />}
        {activeTab === 'scanner' && <QRScanner />}
      </div>
    </div>
  );
};

export default App;
