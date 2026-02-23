import React from 'react';
import { ScanBarcode, Camera } from 'lucide-react';
import { motion } from 'framer-motion';

export default function MobileScannerPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] text-center p-6 space-y-8">
            <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="w-48 h-48 border-4 border-primary/50 rounded-2xl flex items-center justify-center relative bg-black/5"
            >
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary -mt-1 -ml-1"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary -mt-1 -mr-1"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary -mb-1 -ml-1"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary -mb-1 -mr-1"></div>

                <ScanBarcode size={64} className="text-primary/80" />
            </motion.div>

            <div className="space-y-2">
                <h1 className="text-2xl font-bold">Scanning...</h1>
                <p className="text-muted-foreground">Point your camera at a barcode to Add or Search for an item.</p>
            </div>

            <button className="px-8 py-4 bg-primary text-primary-foreground rounded-full font-bold flex items-center gap-3 shadow-xl hover:scale-105 transition-transform">
                <Camera size={24} /> Open Camera
            </button>

            <p className="text-xs text-muted-foreground mt-8">Note: Camera access requires secure context (HTTPS) or localhost.</p>
        </div>
    );
}
