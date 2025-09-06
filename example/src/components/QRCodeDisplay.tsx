import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';

interface QRCodeDisplayProps {
  data: Uint8Array;
  size?: number;
}

const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({ data, size = 200 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, [{ data, mode: 'byte' }], {
        width: size,
        margin: 1,
      }).catch(err => console.error('QR Code generation failed:', err));
    }
  }, [data, size]);

  return <canvas ref={canvasRef} width={size} height={size} />;
};

export default QRCodeDisplay;
