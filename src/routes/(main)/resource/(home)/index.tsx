'use client';

import { memo, useLayoutEffect } from 'react';
import { useLocation } from 'react-router';

import KnowledgeBaseWorkspace from '@/features/KnowledgeBaseWorkspace';

import { useResourceManagerStore } from '../features/store';

const ResourceHomePage = memo(() => {
  const location = useLocation();
  const setLibraryId = useResourceManagerStore((s) => s.setLibraryId);

  // Clear libraryId when on home route using useLayoutEffect
  // useLayoutEffect runs synchronously before browser paint, ensuring state is cleared
  // before child components' useEffects run, while avoiding React's setState-in-render error
  // IMPORTANT: Only depend on location.pathname, NOT currentLibraryId to avoid feedback loop
  // When location changes to /resource, clear libraryId
  // Don't clear when location is /library/* (even if this component is still mounted)
  useLayoutEffect(() => {
    const isOnHomeRoute =
      location.pathname === '/resource' || !location.pathname.includes('/library/');
    if (isOnHomeRoute) {
      setLibraryId(undefined);
    }
  }, [setLibraryId, location.pathname]);

  return <KnowledgeBaseWorkspace />;
});

ResourceHomePage.displayName = 'ResourceHomePage';

export default ResourceHomePage;
