'use client';

import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';

import SideBarHeaderLayout from '@/features/NavPanel/SideBarHeaderLayout';

import LibraryHead from './LibraryHead';

const Header = memo(() => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation('knowledgeBase');
  return (
    <SideBarHeaderLayout
      backTo="/resource"
      left={<LibraryHead id={id || ''} />}
      breadcrumb={[
        {
          href: `/resource/library/${id}`,
          title: t('workspace.title'),
        },
      ]}
    />
  );
});

export default Header;
