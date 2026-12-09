/**
 * @file        EditProfileForm.tsx
 * @owner       IT Team
 * @description Edit profile form for updating name, bio, contact details, and social links
 * @depends     React, Next.js, react-hook-form, zod, profileApi
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Profile, updateProfile } from '@/lib/api/profileApi';
import Toast from '@/components/Toast';
import CustomSelect from '@/components/ui/CustomSelect';

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .or(z.literal(''))
  .refine(
    (val) => {
      if (!val) return true;
      const withProto = /^https?:\/\//i.test(val) ? val : `https://${val}`;
      try {
        new URL(withProto);
        return true;
      } catch {
        return false;
      }
    },
    { message: 'Must be a valid URL (e.g., https://github.com/username)' }
  );

const editProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  bio: z.string().max(500, 'Bio must not exceed 500 characters').optional().or(z.literal('')),
  specialization: z.string().optional().or(z.literal('')),
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  portfolioUrl: optionalUrl,
  twitterUrl: optionalUrl,
});

type EditProfileInput = z.infer<typeof editProfileSchema>;

interface EditProfileFormProps {
  profile: Profile;
  userId: string;
  onSuccess?: (updated: Profile) => void;
}

export default function EditProfileForm({ profile, userId, onSuccess }: EditProfileFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm<EditProfileInput>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      name: profile.name,
      bio: profile.bio || '',
      specialization: (profile.specialization as any) || undefined,
      githubUrl: profile.githubUrl || '',
      linkedinUrl: profile.linkedinUrl || '',
      portfolioUrl: profile.portfolioUrl || '',
      twitterUrl: profile.twitterUrl || '',
    },
  });

  useEffect(() => {
    reset({
      name: profile.name,
      bio: profile.bio || '',
      specialization: profile.specialization || '',
      githubUrl: profile.githubUrl || '',
      linkedinUrl: profile.linkedinUrl || '',
      portfolioUrl: profile.portfolioUrl || '',
      twitterUrl: profile.twitterUrl || '',
    });
  }, [profile, reset]);

  const normalizeOptionalUrl = (val?: string) => {
    const trimmed = (val || '').trim();
    if (!trimmed) return '';
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  };

  const onSubmit = async (data: EditProfileInput) => {
    setIsLoading(true);
    try {
      const payload = {
        name: data.name.trim(),
        bio: data.bio?.trim() || '',
        specialization: data.specialization || undefined,
        githubUrl: normalizeOptionalUrl(data.githubUrl),
        linkedinUrl: normalizeOptionalUrl(data.linkedinUrl),
        portfolioUrl: normalizeOptionalUrl(data.portfolioUrl),
        twitterUrl: normalizeOptionalUrl(data.twitterUrl),
      };
      const updated = await updateProfile(userId, payload);
      setToast({ message: 'Profile updated successfully', type: 'success' });
      onSuccess?.(updated);
      reset({ ...payload, specialization: payload.specialization || '' });
    } catch (error: any) {
      setToast({
        message: error?.response?.data?.message || 'Failed to update profile',
        type: 'error',
      });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <h2 className="text-xl font-bold text-[#0B1F44] mb-6 font-display">Edit Profile</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Name */}
        <div>
          <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">Name</label>
          <input
            {...register('name')}
            type="text"
            className="w-full glass-input px-4 py-3 text-sm"
            placeholder="Enter your name"
          />
          {errors.name && <p className="text-red-500 text-xs font-medium mt-1.5">{errors.name.message}</p>}
        </div>

        {/* Bio */}
        <div>
          <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">Bio</label>
          <textarea
            {...register('bio')}
            rows={4}
            className="w-full glass-input px-4 py-3 text-sm resize-none"
            placeholder="Tell us about yourself (max 500 characters)"
          />
          {errors.bio && <p className="text-red-500 text-xs font-medium mt-1.5">{errors.bio.message}</p>}
        </div>

        {/* Specialization */}
        <div>
          <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">Specialization</label>
          <CustomSelect
            value={watch('specialization') || ''}
            onChange={(val) =>
              setValue('specialization', (val || undefined) as EditProfileInput['specialization'], {
                shouldValidate: true,
              })
            }
            placeholder="Select a specialization"
            hasError={Boolean(errors.specialization)}
            options={[
              { value: '', label: 'Select a specialization' },
              { value: 'AI', label: 'AI' },
              { value: 'IT', label: 'IT' },
              { value: 'Cybersecurity', label: 'Cybersecurity' },
              { value: 'Networking', label: 'Networking' },
              { value: 'Other', label: 'Other' },
            ]}
          />
          {errors.specialization && (
            <p className="text-red-500 text-xs font-medium mt-1.5">{errors.specialization.message}</p>
          )}
        </div>

        {/* Social Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* GitHub */}
          <div>
            <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">GitHub URL</label>
            <input
              {...register('githubUrl')}
              type="url"
              className="w-full glass-input px-4 py-3 text-sm"
              placeholder="https://github.com/..."
            />
            {errors.githubUrl && (
              <p className="text-red-500 text-xs font-medium mt-1.5">{errors.githubUrl.message}</p>
            )}
          </div>

          {/* LinkedIn */}
          <div>
            <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">LinkedIn URL</label>
            <input
              {...register('linkedinUrl')}
              type="url"
              className="w-full glass-input px-4 py-3 text-sm"
              placeholder="https://linkedin.com/..."
            />
            {errors.linkedinUrl && (
              <p className="text-red-500 text-xs font-medium mt-1.5">{errors.linkedinUrl.message}</p>
            )}
          </div>

          {/* Portfolio */}
          <div>
            <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">Portfolio URL</label>
            <input
              {...register('portfolioUrl')}
              type="url"
              className="w-full glass-input px-4 py-3 text-sm"
              placeholder="https://..."
            />
            {errors.portfolioUrl && (
              <p className="text-red-500 text-xs font-medium mt-1.5">{errors.portfolioUrl.message}</p>
            )}
          </div>

          {/* Twitter */}
          <div>
            <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">Twitter URL</label>
            <input
              {...register('twitterUrl')}
              type="url"
              className="w-full glass-input px-4 py-3 text-sm"
              placeholder="https://twitter.com/..."
            />
            {errors.twitterUrl && (
              <p className="text-red-500 text-xs font-medium mt-1.5">{errors.twitterUrl.message}</p>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-5 border-t border-slate-200/80 flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto px-8 py-3 btn-primary text-sm disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {isLoading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
