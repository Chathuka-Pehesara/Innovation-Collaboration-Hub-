/**
 * @file        students/page.tsx
 * @owner       IT Team
 * @description Student search and discovery page
 * @path        frontend/app/students/page.tsx
 */

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function StudentsPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/match?tab=directory');
  }, [router]);

  return null;
}
