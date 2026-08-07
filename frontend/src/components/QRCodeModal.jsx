import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { getQRCode } from '../api/links';
import { useToast } from '../context/ToastContext';

export default function QRCodeModal({ shortCode, fullUrl, onClose }) {
  const { success, error: toastError } = useToast();
  const [qrUrl, setQrUrl] = useState(null);
  const [qrBlob, setQrBlob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let objectUrl;
    setLoading(true);
    setError('');

    getQRCode(shortCode)
      .then((blob) => {
        setQrBlob(blob);
        objectUrl = URL.createObjectURL(blob);
        setQrUrl(objectUrl);
      })
      .catch(() => setError('Failed to generate QR code'))
      .finally(() => setLoading(false));

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [shortCode]);

  const handleEscape = useCallback(
    (e) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleEscape);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = prev;
    };
  }, [handleEscape]);

  const handleDownload = () => {
    if (!qrUrl) return;
    const a = document.createElement('a');
    a.href = qrUrl;
    a.download = `qr-${shortCode}.png`;
    a.click();
    success('QR code downloaded');
  };

  const handleShare = async () => {
    if (!qrUrl) return;

    const shareData = {
      title: 'ShortLink QR Code',
      text: `Scan this QR code to open a short link`,
      url: fullUrl,
    };

    if (navigator.share) {
      try {
        if (navigator.canShare && qrBlob) {
          const file = new File([qrBlob], `qr-${shortCode}.png`, { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            shareData.files = [file];
          }
        }
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(fullUrl);
      success('Link copied to clipboard');
    } catch {
      toastError('Could not share — copy the link manually');
    }
  };

  return createPortal(
    <div
      className="animate-backdrop-in fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="QR code"
    >
      <div
        className="animate-modal-in glass-card rounded-2xl shadow-2xl p-7 w-full max-w-sm text-center relative z-[10000]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">QR Code</h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-5 break-all">{fullUrl}</p>

        {loading && (
          <div className="h-56 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs text-gray-400">Generating…</span>
          </div>
        )}

        {error && (
          <div className="py-6">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {qrUrl && !loading && (
          <div className="animate-fade-in rounded-2xl border border-gray-100 dark:border-white/10 bg-white p-4 inline-block">
            <img src={qrUrl} alt={`QR code for ${shortCode}`} className="mx-auto w-52 h-52" />
          </div>
        )}

        <div className="flex gap-2.5 mt-6">
          <button
            onClick={handleShare}
            disabled={!qrUrl}
            className="flex-1 py-3 text-sm font-semibold bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-200 dark:hover:bg-white/10 disabled:opacity-50 transition-colors"
          >
            Share
          </button>
          <button
            onClick={handleDownload}
            disabled={!qrUrl}
            className="flex-1 py-3 text-sm font-semibold bg-linear-to-r from-indigo-600 to-violet-600 text-white rounded-xl hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 transition-all shadow-md shadow-indigo-500/20"
          >
            Download
          </button>
        </div>
        <button
          onClick={onClose}
          className="mt-2 w-full py-2 text-xs font-medium text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          Close
        </button>
      </div>
    </div>,
    document.body
  );
}
