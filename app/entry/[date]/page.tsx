import { EntryForm } from '@/components/entry/EntryForm';

interface Props {
  params: Promise<{ date: string }>;
}

export default async function EditEntryPage({ params }: Props) {
  const { date } = await params;
  return <EntryForm date={date} />;
}
