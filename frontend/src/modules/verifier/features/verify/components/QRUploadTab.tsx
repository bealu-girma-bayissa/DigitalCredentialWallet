import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, X } from 'lucide-react';

interface QRUploadTabProps {
  uploadedImage: string | null;
  onImageUpload: (file: File) => void;
  onClear: () => void;
  isProcessing?: boolean;
}

export function QRUploadTab({ uploadedImage, onImageUpload, onClear, isProcessing }: QRUploadTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file');
        return;
      }
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }
      onImageUpload(file);
    }
  };

  return (
    <div className="space-y-4">
      <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-[#2EC4B6] transition-colors">
        {uploadedImage ? (
          <div className="space-y-4">
            <div className="flex justify-center">
              <img 
                src={uploadedImage} 
                alt="QR Code" 
                className="max-h-64 rounded-lg border-2 border-[#2EC4B6] shadow-md"
              />
            </div>
            <p className="text-sm text-gray-600">Image uploaded successfully</p>
            <Button
              variant="outline"
              size="sm"
              onClick={onClear}
              disabled={isProcessing}
              className="gap-2 border-[#2EC4B6] text-[#2EC4B6] hover:bg-[#2EC4B6] hover:text-white"
            >
              <X className="h-4 w-4" />
              Clear Image
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <Upload className="h-12 w-12 mx-auto text-slate-400" />
            <div>
              <p className="font-semibold text-gray-900">Upload QR Code Image</p>
              <p className="text-sm text-gray-500 mt-1">PNG, JPG, or GIF (max 5MB)</p>
            </div>
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className="bg-[#2EC4B6] hover:bg-[#1fa39f] text-white"
            >
              Choose File
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
        )}
      </div>
    </div>
  );
}
