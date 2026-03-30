'use client';

import { useRouter } from 'next/navigation';
import { todayString } from '@/lib/utils';

interface LogButtonProps {
  hasEntry: boolean;
}

export function LogButton({ hasEntry }: LogButtonProps) {
  const router = useRouter();
  const today = todayString();

  return (
    <button
      onClick={() => router.push(hasEntry ? `/entry/${today}` : '/entry')}
      className="w-full rounded-xl bg-blue-600 py-4 text-base font-bold text-white active:bg-blue-700 transition-colors"
    >
      {hasEntry ? 'Update Today' : '+ Log Today'}
    </button>
  );
}
