/**
 * @file        AvatarUpload.tsx
 * @owner       IT Team
 * @description Avatar upload component with image preview
 * @depends     React, profileApi
 */

'use client';

import React, { useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { uploadAvatar } from '@/lib/api/profileApi';
import Toast from '@/components/Toast';
import { UploadCloud, Camera, Loader2 } from 'lucide-react';

interface AvatarUploadProps {
  userId: string;
  currentAvatarUrl?: string;
  onSuccess?: (avatarUrl: string) => void;
}

export default function AvatarUpload({ userId, currentAvatarUrl, onSuccess }: AvatarUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(currentAvatarUrl || null);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setToast({ message: 'Only JPEG, PNG, and WebP images are allowed', type: 'error' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setToast({ message: 'File size must not exceed 5 MB', type: 'error' });
      return;
    }

    setSelectedFile(file);

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleUpload = async () => {
    if (!selectedFile) {
      setToast({ message: 'Please select an image first', type: 'error' });
      return;
    }

    setIsLoading(true);
    try {
      const result = await uploadAvatar(userId, selectedFile);
      setToast({ message: 'Avatar uploaded successfully', type: 'success' });
      setPreview(result.avatarUrl);
      setSelectedFile(null);
      onSuccess?.(result.avatarUrl);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      setToast({ message: 'Failed to upload avatar', type: 'error' });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreview(currentAvatarUrl || null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center gap-2.5 mb-6">
        <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
          <Camera size={16} />
        </div>
        <h2 className="text-xl font-bold text-[#0B1F44] font-display">Profile Picture</h2>
      </div>

      <div className="space-y-5">
        {/* Current / Preview Avatar */}
        <div className="flex justify-center">
          {preview ? (
            <div className="relative w-36 h-36 rounded-full p-1 bg-gradient-to-br from-[#0B1F44] to-[#2563EB] shadow-md">
              <div className="relative w-full h-full rounded-full overflow-hidden bg-white">
                <Image
                  src={preview}
                  alt="Avatar preview"
                  fill
                  sizes="144px"
                  className="object-cover"
                />
              </div>
            </div>
          ) : (
            <div className="w-36 h-36 rounded-full bg-gradient-to-br from-[#081632] to-[#1D4ED8] flex items-center justify-center text-white text-4xl font-extrabold shadow-md border-4 border-white">
              <Camera size={36} className="text-blue-200" />
            </div>
          )}
        </div>

        {/* File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileSelect}
          className="hidden"
        />

        {/* Upload Area */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-300 hover:border-[#2563EB] rounded-2xl p-6 text-center cursor-pointer bg-[#F8FAFC] hover:bg-[#EFF6FF]/60 transition-all group"
        >
          <div className="w-11 h-11 rounded-2xl bg-white border border-slate-200/80 text-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white flex items-center justify-center mx-auto mb-3 transition-colors shadow-2xs">
            <UploadCloud size={20} />
          </div>
          <p className="text-sm text-[#0B1F44] font-semibold mb-1">
            Click to choose a new photo
          </p>
          <p className="text-slate-500 text-xs">PNG, JPG, WebP up to 5 MB</p>
        </div>

        {/* File Info */}
        {selectedFile && (
          <div className="bg-[#EFF6FF]/80 border border-blue-200/80 rounded-2xl px-4 py-3">
            <p className="text-xs text-[#0B1F44] font-medium truncate">
              <strong className="font-bold">Selected:</strong> {selectedFile.name} (
              {(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={handleUpload}
            disabled={!selectedFile || isLoading}
            className="btn-primary flex-1 py-2.5 px-4 text-xs disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {isLoading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <span>Upload Avatar</span>
            )}
          </button>
          {selectedFile && (
            <button
              type="button"
              onClick={handleReset}
              className="btn-secondary flex-1 py-2.5 px-4 text-xs"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
