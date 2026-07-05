'use client';

import type { MenuInfo } from '@lobehub/ui';
import { ActionIcon, Center, Empty, Flexbox, Icon, Skeleton, Text } from '@lobehub/ui';
import type { DropdownItem, TabsItem } from '@lobehub/ui/base-ui';
import { Button, confirmModal, DropdownMenu, Tabs } from '@lobehub/ui/base-ui';
import type { LucideIcon } from 'lucide-react';
import {
  BookOpenTextIcon,
  CompassIcon,
  FilePlus2Icon,
  LockIcon,
  MoreHorizontalIcon,
  PencilLineIcon,
  PlusIcon,
  RefreshCwIcon,
  TrashIcon,
  UsersIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { memo, useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import RepoIcon from '@/components/LibIcon';
import { useCreateNewModal } from '@/features/LibraryModal';
import { useWorkspaceAwareNavigate } from '@/features/Workspace/useWorkspaceAwareNavigate';
import { usePermission } from '@/hooks/usePermission';
import { useResourceManagerStore } from '@/routes/(main)/resource/features/store';
import { useKnowledgeBaseStore } from '@/store/library';
import type { KnowledgeBaseItem } from '@/types/knowledgeBase';

import { styles } from './style';

type KnowledgeBaseWorkspaceTab = 'created' | 'subscribed';

const formatDate = (date: Date | string, language: string) => {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return '';

  return new Intl.DateTimeFormat(language, {
    day: '2-digit',
    month: 'short',
  }).format(value);
};

interface KnowledgeBaseCardProps {
  item: KnowledgeBaseItem;
  onOpen: (id: string) => void;
}

const KnowledgeBaseCard = memo<KnowledgeBaseCardProps>(({ item, onOpen }) => {
  const { i18n, t } = useTranslation(['knowledgeBase', 'common']);
  const { open } = useCreateNewModal();
  const removeKnowledgeBase = useKnowledgeBaseStore((s) => s.removeKnowledgeBase);
  const { allowed: canEdit } = usePermission('edit_own_content');

  const handleEdit = useCallback(() => {
    if (!canEdit) return;

    open({
      id: item.id,
      initialValues: {
        description: item.description || '',
        name: item.name,
      },
    });
  }, [canEdit, item.description, item.id, item.name, open]);

  const handleDelete = useCallback(() => {
    if (!canEdit) return;

    confirmModal({
      cancelText: t('cancel', { ns: 'common' }),
      content: t('workspace.delete.content', { ns: 'knowledgeBase', name: item.name }),
      okButtonProps: { danger: true },
      okText: t('delete', { ns: 'common' }),
      onOk: async () => {
        await removeKnowledgeBase(item.id);
      },
      title: t('workspace.delete.title', { ns: 'knowledgeBase' }),
    });
  }, [canEdit, item.id, item.name, removeKnowledgeBase, t]);

  const menuItems = useMemo<DropdownItem[]>(
    () => [
      {
        disabled: !canEdit,
        icon: <PencilLineIcon size={16} />,
        key: 'edit',
        label: t('edit', { ns: 'common' }),
        onClick: (info: MenuInfo) => {
          info.domEvent?.stopPropagation();
          handleEdit();
        },
      },
      { type: 'divider' },
      {
        danger: true,
        disabled: !canEdit,
        icon: <TrashIcon size={16} />,
        key: 'delete',
        label: t('delete', { ns: 'common' }),
        onClick: (info: MenuInfo) => {
          info.domEvent?.stopPropagation();
          handleDelete();
        },
      },
    ],
    [canEdit, handleDelete, handleEdit, t],
  );

  const updatedAt = formatDate(item.updatedAt, i18n.language);
  const handleOpen = useCallback(() => {
    onOpen(item.id);
  }, [item.id, onOpen]);

  return (
    <div
      className={styles.card}
      role="button"
      tabIndex={0}
      onClick={handleOpen}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleOpen();
        }
      }}
    >
      <Flexbox gap={16}>
        <Flexbox horizontal align="flex-start" gap={12} justify="space-between">
          <Flexbox horizontal align="center" gap={12} style={{ minWidth: 0 }}>
            <div className={styles.iconBox}>
              <RepoIcon size={22} />
            </div>
            <Text ellipsis as="h2" fontSize={24} weight={700}>
              {item.name}
            </Text>
          </Flexbox>
          <DropdownMenu items={menuItems} placement="bottomRight">
            <ActionIcon
              icon={MoreHorizontalIcon}
              size="small"
              title={t('workspace.card.more', { ns: 'knowledgeBase' })}
              onClick={(event) => event.stopPropagation()}
            />
          </DropdownMenu>
        </Flexbox>
        <Text className={styles.cardDescription} fontSize={14} type="secondary">
          {item.description || t('workspace.card.noDescription', { ns: 'knowledgeBase' })}
        </Text>
      </Flexbox>
      <Flexbox horizontal align="center" gap={12} justify="space-between">
        <Flexbox horizontal align="center" className={styles.cardMeta} gap={6}>
          <Icon
            className={styles.metaIcon}
            icon={item.isPublic ? UsersIcon : LockIcon}
            size={16}
          />
          <Text ellipsis type="secondary">
            {item.isPublic
              ? t('workspace.card.public', { ns: 'knowledgeBase' })
              : t('workspace.card.private', { ns: 'knowledgeBase' })}
          </Text>
        </Flexbox>
        <Text className={styles.cardMeta} type="secondary">
          {updatedAt
            ? t('workspace.card.updatedAt', { date: updatedAt, ns: 'knowledgeBase' })
            : t('workspace.card.updatedRecently', { ns: 'knowledgeBase' })}
        </Text>
      </Flexbox>
    </div>
  );
});

KnowledgeBaseCard.displayName = 'KnowledgeBaseCard';

interface CreateKnowledgeBaseCardProps {
  disabled?: boolean;
  onCreate: () => void;
}

const CreateKnowledgeBaseCard = memo<CreateKnowledgeBaseCardProps>(({ disabled, onCreate }) => {
  const { t } = useTranslation('knowledgeBase');

  return (
    <button
      className={`${styles.card} ${styles.createCard}`}
      disabled={disabled}
      type="button"
      onClick={onCreate}
    >
      <Flexbox align="center" gap={14}>
        <Icon icon={FilePlus2Icon} size={28} />
        <Text fontSize={18} type="secondary" weight={600}>
          {t('workspace.createCard.title')}
        </Text>
      </Flexbox>
    </button>
  );
});

CreateKnowledgeBaseCard.displayName = 'CreateKnowledgeBaseCard';

const KnowledgeBaseSkeleton = memo(() => (
  <div className={styles.cardGrid}>
    {Array.from({ length: 4 }).map((_, index) => (
      <Flexbox className={styles.skeletonCard} gap={18} key={index}>
        <Flexbox horizontal align="center" gap={12}>
          <Skeleton.Avatar active shape="square" size={40} />
          <Skeleton.Button active style={{ height: 28, width: 160 }} />
        </Flexbox>
        <Skeleton active paragraph={{ rows: 2 }} title={false} />
        <Flexbox horizontal justify="space-between">
          <Skeleton.Button active size="small" style={{ width: 88 }} />
          <Skeleton.Button active size="small" style={{ width: 72 }} />
        </Flexbox>
      </Flexbox>
    ))}
  </div>
));

KnowledgeBaseSkeleton.displayName = 'KnowledgeBaseSkeleton';

interface WorkspaceEmptyProps {
  action?: ReactNode;
  description: string;
  icon: LucideIcon;
  title: string;
}

const WorkspaceEmpty = memo<WorkspaceEmptyProps>(({ action, description, icon, title }) => (
  <div className={styles.emptyPanel}>
    <Center>
      <Empty
        description={description}
        icon={icon}
        title={title}
        type="page"
        descriptionProps={{
          fontSize: 14,
        }}
        style={{
          maxWidth: 520,
        }}
      >
        {action}
      </Empty>
    </Center>
  </div>
));

WorkspaceEmpty.displayName = 'WorkspaceEmpty';

const KnowledgeBaseWorkspace = memo(() => {
  const { t } = useTranslation(['knowledgeBase', 'common']);
  const [activeTab, setActiveTab] = useState<KnowledgeBaseWorkspaceTab>('created');
  const navigate = useWorkspaceAwareNavigate();
  const setLibraryId = useResourceManagerStore((s) => s.setLibraryId);
  const useFetchKnowledgeBaseList = useKnowledgeBaseStore((s) => s.useFetchKnowledgeBaseList);
  const refreshKnowledgeBaseList = useKnowledgeBaseStore((s) => s.refreshKnowledgeBaseList);
  const { data = [], error, isLoading } = useFetchKnowledgeBaseList();
  const { open } = useCreateNewModal();
  const { allowed: canCreate, reason } = usePermission('create_content');

  const handleOpen = useCallback(
    (id: string) => {
      setLibraryId(id);
      navigate(`/resource/library/${id}`);
    },
    [navigate, setLibraryId],
  );

  const handleCreate = useCallback(() => {
    if (!canCreate) return;

    open({
      onSuccess: (id) => {
        setLibraryId(id);
        navigate(`/resource/library/${id}`);
      },
    });
  }, [canCreate, navigate, open, setLibraryId]);

  const tabItems = useMemo<TabsItem[]>(
    () => [
      {
        key: 'created',
        label: t('workspace.tabs.created'),
      },
      {
        key: 'subscribed',
        label: t('workspace.tabs.subscribed'),
      },
    ],
    [t],
  );

  const renderCreatedContent = () => {
    if (isLoading) return <KnowledgeBaseSkeleton />;

    if (error) {
      return (
        <WorkspaceEmpty
          description={t('workspace.error.description')}
          icon={BookOpenTextIcon}
          title={t('workspace.error.title')}
          action={
            <Button icon={<Icon icon={RefreshCwIcon} />} onClick={() => refreshKnowledgeBaseList()}>
              {t('retry', { ns: 'common' })}
            </Button>
          }
        />
      );
    }

    if (data.length === 0) {
      return (
        <WorkspaceEmpty
          description={t('workspace.empty.created.description')}
          icon={BookOpenTextIcon}
          title={t('workspace.empty.created.title')}
          action={
            <Button
              disabled={!canCreate}
              icon={<Icon icon={PlusIcon} />}
              type="primary"
              onClick={handleCreate}
            >
              {canCreate
                ? t('workspace.empty.created.action')
                : (reason ?? t('workspace.empty.created.disabled'))}
            </Button>
          }
        />
      );
    }

    return (
      <div className={styles.cardGrid}>
        <CreateKnowledgeBaseCard disabled={!canCreate} onCreate={handleCreate} />
        {data.map((item) => (
          <KnowledgeBaseCard item={item} key={item.id} onOpen={handleOpen} />
        ))}
      </div>
    );
  };

  const renderSubscribedContent = () => (
    <WorkspaceEmpty
      description={t('workspace.empty.subscribed.description')}
      icon={UsersIcon}
      title={t('workspace.empty.subscribed.title')}
      action={
        <Button icon={<Icon icon={CompassIcon} />} onClick={() => navigate('/community')}>
          {t('workspace.empty.subscribed.action')}
        </Button>
      }
    />
  );

  return (
    <div className={styles.container}>
      <Flexbox className={styles.content} gap={40}>
        <Flexbox gap={12}>
          <Text as="h1" fontSize={40} weight={800}>
            {t('workspace.title')}
          </Text>
          <Text fontSize={18} type="secondary" weight={500}>
            {t('workspace.subtitle')}
          </Text>
        </Flexbox>

        <Flexbox gap={24}>
          <div className={styles.tabHeader}>
            <Tabs
              activeKey={activeTab}
              items={tabItems}
              onChange={(key) => setActiveTab(key as KnowledgeBaseWorkspaceTab)}
            />
            {activeTab === 'created' && data.length > 0 && (
              <Button
                disabled={!canCreate}
                icon={<Icon icon={PlusIcon} />}
                type="primary"
                onClick={handleCreate}
              >
                {t('workspace.actions.create')}
              </Button>
            )}
          </div>
          {activeTab === 'created' ? renderCreatedContent() : renderSubscribedContent()}
        </Flexbox>
      </Flexbox>
    </div>
  );
});

KnowledgeBaseWorkspace.displayName = 'KnowledgeBaseWorkspace';

export default KnowledgeBaseWorkspace;
