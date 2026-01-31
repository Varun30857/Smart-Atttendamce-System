import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

const QrScanner = ({ onScanSuccess, onScanFailure }) => {
    const scannerRef = useRef(null);
    const [scanResult, setScanResult] = useState(null);

    useEffect(() => {
        // Prevent multiple initializations
        if (scannerRef.current) return;

        const scanner = new Html5QrcodeScanner(
            "reader",
            { fps: 10, qrbox: { width: 250, height: 250 } },
            /* verbose= */ false
        );

        scanner.render(
            (decodedText) => {
                setScanResult(decodedText);
                onScanSuccess(decodedText);
                scanner.clear();
            },
            (error) => {
                if (onScanFailure) onScanFailure(error);
            }
        );

        scannerRef.current = scanner;

        return () => {
            if (scannerRef.current) {
                scannerRef.current.clear().catch(err => console.error("Failed to clear scanner", err));
            }
        }
    }, [onScanSuccess, onScanFailure]);

    return (
        <div id="reader" style={{ width: '100%', maxWidth: '500px', margin: '0 auto', overflow: 'hidden', borderRadius: '12px' }}></div>
    );
};

export default QrScanner;
