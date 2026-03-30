'use client';

import { EntryForm } from '@/components/entry/EntryForm';
import { todayString } from '@/lib/utils';

export default function EntryPage() {
  // todayString() runs client-side so it uses the user's local timezone
  const today = todayString();
  return <EntryForm date={today} />;
}
