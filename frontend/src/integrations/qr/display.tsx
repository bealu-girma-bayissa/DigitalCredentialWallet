import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface Props {
  data: string;
  size?: number;
}

export function QrCodeDisplay({ data, size = 250 }: Props) {
  const [src, setSrc] = useState<string>('');

  useEffect(() => {
    if (!data) return;
    QRCode.toDataURL(data, {
      width: size,
      margin: 2,
    })
      .then(setSrc)
      .catch(console.error);
  }, [data, size]);

  if (!src) return null;

  return (
    <img 
      src={src} 
      alt="QR Code"
      style={{ width: size, height: size }}
      className="object-contain rounded-xl shadow-sm border p-4 bg-white"
    />
  );
}
