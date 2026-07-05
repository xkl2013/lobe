'use client';

import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import SideBarHeaderLayout from '@/features/NavPanel/SideBarHeaderLayout';

const Header = memo(() => {
  const { t } = useTranslation('knowledgeBase');

  return (
    <SideBarHeaderLayout
      breadcrumb={[
        {
          href: '/resource',
          title: t('workspace.title'),
        },
      ]}
    />
  );
});

export default Header;
