import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, X, ZapOff } from 'lucide-react';
import { Modal } from '../ui/Modal';
import toast from 'react-hot-toast';

interface BarcodeScannerProps {
  open: boolean;
  onClose: () => void;
  onScan: (value: string) => void;
  label?: string;
}

export const BarcodeScanner = ({ open, onClose, onScan, label = 'Scan Barcode' }: BarcodeScannerProps) => {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [scanning, setScanning] = useState(false);
  const containerId = 'qr-reader-container';

  const startScanner = async () => {
    try {
      const scanner = new Html5Qrcode(containerId);
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 150 } },
        (decodedText) => {
          onScan(decodedText);
          stopScanner();
          onClose();
        },
        undefined
      );
      setScanning(true);
    } catch (err) {
      toast.error('Camera access denied or not available');
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current && scanning) {
      await scannerRef.current.stop().catch(() => {});
      scannerRef.current = null;
      setScanning(false);
    }
  };

  useEffect(() => {
    if (open) {
      setTimeout(startScanner, 300);
    } else {
      stopScanner();
    }
    return () => { stopScanner(); };
  }, [open]);

  const handleClose = () => {
    stopScanner();
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title={label} size="sm">
      <div className="space-y-4">
        <div id={containerId} className="w-full rounded-xl overflow-hidden bg-black min-h-[200px] flex items-center justify-center">
          {!scanning && (
            <div className="text-center py-8 text-[#4a5168]">
              <Camera size={32} className="mx-auto mb-2" />
              <p className="text-sm">Initializing camera…</p>
            </div>
          )}
        </div>
        <p className="text-xs text-center text-[#8b92a8]">
          Point your camera at a barcode or QR code
        </p>
        <button onClick={handleClose} className="btn-secondary w-full justify-center">
          <ZapOff size={15} /> Cancel Scan
        </button>
      </div>
    </Modal>
  );
};
