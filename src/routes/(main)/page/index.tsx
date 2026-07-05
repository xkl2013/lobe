'use client';

import { memo, Suspense } from 'react';

import Loading from '@/components/Loading/BrandTextLoading';
import { PagesHome } from '@/features/Pages';

const PagesPage = memo(() => {
  return (
    <Suspense fallback={<Loading debugId="PagesPage" />}>
      <PagesHome />
    </Suspense>
  );
});

PagesPage.displayName = 'PagesPage';

export default PagesPage;
