'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ShowcasePage from '@/components/ShowcasePage';

function ShowcaseWithTab() {
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab') === 'legacy' ? 'legacy' : 'agent';
  return <ShowcasePage initialTab={tab} />;
}

export default function Page() {
  return (
    <Suspense>
      <ShowcaseWithTab />
    </Suspense>
  );
}
