import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { useNavigate } from 'react-router-dom';
import { useInventoryStore } from '../store/inventoryStore';
import { ArrowLeft, AlertTriangle } from 'lucide-react';

export default function MobileScannerPage() {
    const navigate = useNavigate();
    const { items } = useInventoryStore();
    const [scanResult, setScanResult] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [cameraPermission, setCameraPermission] = useState(false);

    // Use a ref to track items to avoid restarting scanner when items change
    const itemsRef = useRef(items);
    useEffect(() => {
        itemsRef.current = items;
    }, [items]);

    const scannerRef = useRef<Html5Qrcode | null>(null);
    const isRunningRef = useRef(false);
    const mountedRef = useRef(true);

    useEffect(() => {
        mountedRef.current = true;
        return () => { mountedRef.current = false; };
    }, []);

    const onScanSuccess = useCallback((decodedText: string) => {
        const cleanText = decodedText.trim();
        setScanResult(cleanText);

        console.log(`Scanning: '${cleanText}'`);

        const currentItems = itemsRef.current;
        const foundItem = currentItems.find(item =>
            item.sku.toLowerCase().trim() === cleanText.toLowerCase() ||
            item.id === cleanText
        );

        if (foundItem) {
            // Stop scanning and navigate
            if (scannerRef.current && isRunningRef.current) {
                scannerRef.current.stop().then(() => {
                    isRunningRef.current = false;
                    navigate(`/inventory/${foundItem.id}`);
                }).catch(console.error);
            } else {
                navigate(`/inventory/${foundItem.id}`);
            }
        }
    }, [navigate]);

    useEffect(() => {
        const startScanner = async () => {
            // Prevent double-init
            if (scannerRef.current || isRunningRef.current) return;

            try {
                if (!mountedRef.current) return;

                // 2. Initialize Scanner
                // Clear any existing instance first
                if (scannerRef.current) {
                    try {
                        await (scannerRef.current as Html5Qrcode).stop();
                        (scannerRef.current as Html5Qrcode).clear();
                    } catch (e) {
                        // ignore
                    }
                }

                const html5QrCode = new Html5Qrcode("reader");
                scannerRef.current = html5QrCode;

                // 3. Start Scanning with config
                await html5QrCode.start(
                    { facingMode: "environment" },
                    {
                        fps: 10,
                        qrbox: { width: 250, height: 250 },
                        aspectRatio: 1.0,
                    },
                    (decodedText) => {
                        if (mountedRef.current) {
                            onScanSuccess(decodedText);
                        }
                    },
                    (_) => {
                        // ignore scan errors, they happen when no code is in frame
                    }
                );

                if (mountedRef.current) {
                    isRunningRef.current = true;
                    setCameraPermission(true);
                    setError(null);
                }
            } catch (err) {
                console.error("Scanner init error:", err);
                if (mountedRef.current) {
                    let msg = "Camera failed to start.";
                    if (err instanceof Error) {
                        msg += ` ${err.message}`;
                    }
                    setError(msg);
                    setCameraPermission(false);
                }
            }
        };

        // Small delay to ensure DOM is ready
        const timer = setTimeout(() => {
            startScanner();
        }, 500);

        return () => {
            clearTimeout(timer);
            if (scannerRef.current) {
                scannerRef.current.stop().then(() => {
                    if (scannerRef.current) {
                        try {
                            scannerRef.current.clear();
                        } catch (e) {
                            console.warn("Retrying scanner clear", e);
                        }
                        scannerRef.current = null;
                        isRunningRef.current = false;
                    }
                }).catch(err => {
                    console.error("Failed to stop scanner", err);
                });
            }
        };
    }, [onScanSuccess]);

    const handleManualEntry = () => {
        navigate('/inventory');
    };

    return (
        <div className="max-w-md mx-auto space-y-6">
            <div className="flex items-center gap-4 mb-4">
                <button
                    onClick={() => navigate('/dashboard')}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                    <ArrowLeft size={24} className="text-slate-600 dark:text-slate-300" />
                </button>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Scan Item</h1>
            </div>

            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm relative min-h-[300px]">
                <div id="reader" className="w-full h-full rounded-lg overflow-hidden"></div>

                {!cameraPermission && !error && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-100 dark:bg-slate-900 rounded-lg z-10">
                        <p className="text-slate-500 dark:text-slate-400 animate-pulse">Initializing Camera...</p>
                    </div>
                )}

                {error && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 text-center rounded-lg z-10">
                        <AlertTriangle size={32} className="mb-2" />
                        <p>{error}</p>
                    </div>
                )}
            </div>

            {scanResult && !items.find(i => i.sku.toLowerCase().trim() === scanResult.toLowerCase().trim() || i.id === scanResult.trim()) && (
                <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-xl border border-amber-200 dark:border-amber-700 flex flex-col items-center text-center space-y-3">
                    <AlertTriangle className="text-amber-600 dark:text-amber-400" size={32} />
                    <div>
                        <h3 className="font-bold text-amber-900 dark:text-amber-100">Item Not Found</h3>
                        <p className="text-amber-700 dark:text-amber-300 text-sm">
                            Scanned code: <span className="font-mono font-bold">'{scanResult}'</span>
                        </p>
                    </div>
                    <button
                        onClick={handleManualEntry}
                        className="w-full py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-medium"
                    >
                        Go to Inventory to Add
                    </button>
                    <button
                        onClick={() => window.location.reload()}
                        className="text-amber-600 dark:text-amber-400 text-sm underline"
                    >
                        Scan Again
                    </button>
                </div>
            )}

            <div className="text-center">
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                    Point your camera at a barcode or QR code to scan.
                </p>
            </div>
        </div>
    );
}
