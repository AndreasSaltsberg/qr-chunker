import React, { useEffect, useRef, useState } from 'react';
import QrScanner from '@asaltsberg/qr-scanner-byte-mode';
import { createWorker } from '@asaltsberg/qr-scanner-byte-mode/qr-scanner-worker.min.js';

const worker = createWorker();

interface QRScannerCameraProps {
  onScan: (data: Uint8Array) => void;
  onError?: (err: any) => void;
}

const QRScannerCamera: React.FC<QRScannerCameraProps> = ({
  onScan,
  onError,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<QrScanner | null>(null);
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(
    null
  );

  useEffect(() => {
    // Check/request camera permissions
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then(stream => {
        setPermissionGranted(true);
        stream.getTracks().forEach(t => t.stop());
      })
      .catch(err => {
        console.error('Camera permission denied:', err);
        setPermissionGranted(false);
        if (onError) onError(err);
      });
  }, [onError]);

  useEffect(() => {
    if (permissionGranted && videoRef.current && !scannerRef.current) {
      scannerRef.current = new QrScanner(
        videoRef.current,
        result => {
          console.log('result', result);
          onScan(result.data as Uint8Array);
        },
        {
          highlightScanRegion: true,
          highlightCodeOutline: true,
          qrEngine: Promise.resolve(worker),
          byteMode: true,
        }
      );

      scannerRef.current.start().catch(err => {
        console.error('Camera start failed:', err);
        if (onError) onError(err);
      });
    }
  }, [permissionGranted, onScan, onError]);

  useEffect(() => {
    return () => {
      scannerRef.current?.stop();
    };
  }, []);

  if (permissionGranted === false) {
    return (
      <div className="p-4 bg-red-100 rounded text-red-800 text-sm">
        Camera access denied. Please enable camera permissions in your browser
        settings.
      </div>
    );
  }

  if (permissionGranted === null) {
    return (
      <div className="p-4 bg-yellow-100 rounded text-yellow-800 text-sm">
        Requesting camera access...
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      style={{ width: '100%', borderRadius: '8px', maxWidth: 400 }}
    />
  );
};

export default QRScannerCamera;
