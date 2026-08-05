import { useState, useEffect } from 'react';
import { getQRCode } from '../api/links';

export default function QRCodeModal({ shortCode, fullUrl, onClose }) {
  const [qrUrl, setQrUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let objectUrl;
    setLoading(true);
    setError('');

    getQRCode(shortCode)
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setQrUrl(objectUrl);
      })
      .catch(() => setError('Failed to generate QR code'))
      .finally(() => setLoading(false));

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [shortCode]);

  const handleDownload = () => {
    if (!qrUrl) return;
    const a = document.createElement('a');
    a.href = qrUrl;
    a.download = `qr-${shortCode}.png`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-xl p-6 w-full max-w-xs text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-1">QR Code</h3>
        <p className="text-xs text-gray-500 mb-4 break-all">{fullUrl}</p>

        {loading && (
          <div className="h-48 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

        {qrUrl && !loading && (
          <img src={qrUrl} alt={`QR code for ${shortCode}`} className="mx-auto w-48 h-48" />
        )}

        <div className="flex gap-2 mt-5">
          <button
            onClick={handleDownload}
            disabled={!qrUrl}
            className="flex-1 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            Download
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
