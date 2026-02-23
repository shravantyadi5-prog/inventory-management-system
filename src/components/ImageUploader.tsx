import React, { useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

interface ImageUploaderProps {
    currentImage?: string;
    onImageChange: (base64: string | undefined) => void;
}

export function ImageUploader({ currentImage, onImageChange }: ImageUploaderProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        processFile(file);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (!file) return;

        processFile(file);
    };

    const processFile = (file: File) => {
        setError(null);

        // Validate type
        if (!file.type.startsWith('image/')) {
            setError('Please upload an image file (JPG, PNG, WebP)');
            return;
        }

        // Validate size (max 2MB)
        if (file.size > 2 * 1024 * 1024) {
            setError('Image size must be less than 2MB');
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            const base64 = reader.result as string;
            onImageChange(base64);
        };
        reader.readAsDataURL(file);
    };

    const handleRemove = () => {
        onImageChange(undefined);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Item Image
            </label>

            {currentImage ? (
                <div className="relative group rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 w-full max-w-xs aspect-video bg-slate-100 dark:bg-slate-900">
                    <img
                        src={currentImage}
                        alt="Item preview"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg backdrop-blur-sm transition-colors"
                        >
                            Change
                        </button>
                        <button
                            type="button"
                            onClick={handleRemove}
                            className="p-2 bg-red-500/80 hover:bg-red-500 text-white rounded-lg backdrop-blur-sm transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>
            ) : (
                <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                    className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 dark:hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                    <div className="flex flex-col items-center gap-2 text-slate-500 dark:text-slate-400">
                        <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-full">
                            <Upload size={24} />
                        </div>
                        <div>
                            <p className="font-medium text-slate-900 dark:text-white">Click to upload</p>
                            <p className="text-sm">or drag and drop</p>
                        </div>
                        <p className="text-xs text-slate-400">PNG, JPG, WebP up to 2MB</p>
                    </div>
                </div>
            )}

            {error && (
                <p className="text-sm text-red-500 mt-1">{error}</p>
            )}

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
            />
        </div>
    );
}
