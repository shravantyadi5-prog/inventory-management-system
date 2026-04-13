import React, { useRef } from 'react';
import { ImagePlus, X } from 'lucide-react';

interface ImageUploadProps {
    value: string;         // base64 data URL or empty string
    onChange: (url: string) => void;
}

export function ImageUpload({ value, onChange }: ImageUploadProps) {
    const fileRef = useRef<HTMLInputElement>(null);

    const handleFile = (file: File) => {
        if (!file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = (e) => onChange(e.target?.result as string);
        reader.readAsDataURL(file);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    };

    if (value) {
        return (
            <div className="relative w-40 h-40 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-600 group">
                <img src={value} alt="Item" className="w-full h-full object-cover" />
                <button
                    type="button"
                    onClick={() => onChange('')}
                    className="absolute top-2 right-2 p-1 bg-black/60 hover:bg-black/80 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                >
                    <X size={14} />
                </button>
                <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="absolute inset-x-0 bottom-0 py-1.5 bg-black/60 hover:bg-black/80 text-white text-xs font-semibold text-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                    Change
                </button>
                <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
                />
            </div>
        );
    }

    return (
        <div
            className="flex flex-col items-center justify-center gap-2 w-full h-36 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors"
            onClick={() => fileRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
        >
            <ImagePlus size={28} className="text-slate-400" />
            <p className="text-sm text-slate-500 dark:text-slate-400">Click or drag & drop an image</p>
            <p className="text-xs text-slate-400">PNG, JPG, WebP — stored locally</p>
            <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
            />
        </div>
    );
}
