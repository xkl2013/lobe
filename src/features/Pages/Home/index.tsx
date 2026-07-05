'use client';

import { CUSTOM_DOCUMENT_FILE_TYPE } from '@lobechat/const';
import {
  ActionIcon,
  Center,
  Flexbox,
  Icon,
  Skeleton,
  Tag,
  Text,
  TextArea,
} from '@lobehub/ui';
import { App } from 'antd';
import { createStaticStyles, cx } from 'antd-style';
import dayjs from 'dayjs';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowDownUp,
  Bold,
  CalendarDays,
  Clock3,
  Expand,
  Filter,
  ImageIcon,
  Italic,
  LinkIcon,
  List,
  ListOrdered,
  Mic,
  MoreHorizontal,
  PlayCircle,
  RefreshCw,
  SendHorizontal,
  Underline,
  UsersRound,
  Volume2,
} from 'lucide-react';
import type { ChangeEvent, KeyboardEvent } from 'react';
import { memo, useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { usePermission } from '@/hooks/usePermission';
import { pageSelectors, usePageStore } from '@/store/page';
import type { LobeDocument } from '@/types/document';
import { DocumentSourceType } from '@/types/document';

const MAX_VISIBLE_NOTES = 10;
const TITLE_MAX_LENGTH = 42;

const styles = createStaticStyles(({ css, cssVar }) => ({
  attachmentInput: css`
    display: none;
  `,
  composer: css`
    border: 1px solid ${cssVar.colorBorderSecondary};
    border-radius: 16px;
    background: ${cssVar.colorBgContainer};
    box-shadow: 0 1px 2px rgb(0 0 0 / 2%);
  `,
  composerTextarea: css`
    textarea {
      min-height: 118px !important;
      padding: 24px 28px 12px !important;
      border: 0 !important;
      box-shadow: none !important;
      font-size: 18px;
      font-weight: 600;
      resize: none !important;
    }
  `,
  composerTools: css`
    min-height: 56px;
    padding: 0 22px 16px;
  `,
  content: css`
    overflow-y: auto;
    width: 100%;
    height: 100%;
    background: ${cssVar.colorBgLayout};
  `,
  contentInner: css`
    width: min(100%, 1280px);
    margin: 0 auto;
    padding: 16px 32px 48px;

    @media (max-width: 768px) {
      padding: 12px 16px 32px;
    }
  `,
  disabledCard: css`
    cursor: not-allowed;
    opacity: 0.55;
  `,
  empty: css`
    min-height: 220px;
    border: 1px dashed ${cssVar.colorBorderSecondary};
    border-radius: 8px;
    color: ${cssVar.colorTextTertiary};
    background: ${cssVar.colorBgContainer};
  `,
  headerAction: css`
    color: ${cssVar.colorTextSecondary};
  `,
  noteAudioBar: css`
    border-radius: 8px;
    background: ${cssVar.colorFillQuaternary};
  `,
  noteCard: css`
    appearance: none;
    cursor: pointer;

    width: 100%;
    padding: 22px;
    border: 1px solid ${cssVar.colorBorderSecondary};
    border-radius: 8px;

    text-align: start;
    font: inherit;

    background: ${cssVar.colorBgContainer};

    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease,
      transform 0.2s ease;

    &:hover {
      transform: translateY(-1px);
      border-color: ${cssVar.colorPrimaryBorder};
      box-shadow: 0 12px 28px rgb(0 0 0 / 6%);
    }
  `,
  noteExcerpt: css`
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;

    line-height: 1.75;
    color: ${cssVar.colorText};
  `,
  noteList: css`
    margin-top: 12px;
  `,
  noteMeta: css`
    color: ${cssVar.colorTextSecondary};
  `,
  noteTitle: css`
    overflow: hidden;

    max-width: 100%;

    font-size: 20px;
    font-weight: 700;
    line-height: 1.35;
    color: ${cssVar.colorText};
    text-overflow: ellipsis;
    white-space: nowrap;
  `,
  quickAction: css`
    appearance: none;
    cursor: pointer;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    min-height: 144px;
    padding: 20px 16px;
    border: 1px solid ${cssVar.colorBorderSecondary};
    border-radius: 8px;

    color: ${cssVar.colorText};
    font: inherit;
    text-align: center;

    background: ${cssVar.colorBgContainer};

    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease,
      transform 0.2s ease;

    &:hover {
      transform: translateY(-1px);
      border-color: ${cssVar.colorPrimaryBorder};
      box-shadow: 0 10px 24px rgb(0 0 0 / 5%);
    }
  `,
  quickActionGrid: css`
    display: grid;
    grid-template-columns: repeat(5, minmax(140px, 1fr));
    gap: 16px;

    @media (max-width: 1080px) {
      grid-template-columns: repeat(3, minmax(140px, 1fr));
    }

    @media (max-width: 640px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  `,
  quickActionIcon: css`
    display: flex;
    align-items: center;
    justify-content: center;

    width: 48px;
    height: 48px;
    border-radius: 50%;
    margin-block-end: 16px;

    color: ${cssVar.colorPrimary};
    background: ${cssVar.colorPrimaryBg};
  `,
  sectionTitle: css`
    font-size: 20px;
    font-weight: 700;
    color: ${cssVar.colorTextSecondary};
  `,
  sendButton: css`
    width: 58px;
    height: 40px;
    border-radius: 10px;
    color: ${cssVar.colorTextLightSolid};
    background: ${cssVar.colorPrimary};

    &:disabled {
      color: ${cssVar.colorTextQuaternary};
      background: ${cssVar.colorFillQuaternary};
    }
  `,
  separator: css`
    width: 1px;
    height: 20px;
    background: ${cssVar.colorBorderSecondary};
  `,
  toolbarIcon: css`
    color: ${cssVar.colorTextDescription};
  `,
}));

const appendDraftBlock = (draft: string, block: string) => {
  const trimmed = draft.trimEnd();
  return trimmed ? `${trimmed}\n\n${block}` : block;
};

const normalizeTitle = (content: string, fallback: string) => {
  const firstLine = content
    .split('\n')
    .map((line) => line.trim())
    .find(Boolean);

  if (!firstLine) return fallback;

  const cleanTitle = firstLine.replace(/^#+\s*/, '').replaceAll('*', '').trim();
  return cleanTitle.length > TITLE_MAX_LENGTH
    ? `${cleanTitle.slice(0, TITLE_MAX_LENGTH)}...`
    : cleanTitle;
};

const getTimestamp = (date?: Date | string | null) => {
  if (!date) return '';
  const value = dayjs(date);
  return value.isValid() ? value.format('MM/DD HH:mm') : '';
};

const getWordCount = (content?: string | null) => {
  if (!content) return 0;
  return content.trim().split(/\s+/).filter(Boolean).length;
};

const getNotePreview = (document: LobeDocument, fallback: string) => {
  const content = document.content?.trim();
  if (!content) return fallback;

  return content.replaceAll(/\s+/g, ' ');
};

const LoadingList = memo(() => (
  <Flexbox className={styles.noteList} gap={16}>
    {[0, 1, 2].map((item) => (
      <Flexbox className={styles.noteCard} gap={14} key={item}>
        <Skeleton.Button active style={{ height: 24, width: '42%' }} />
        <Skeleton active paragraph={{ rows: 3, width: ['100%', '95%', '72%'] }} title={false} />
      </Flexbox>
    ))}
  </Flexbox>
));

LoadingList.displayName = 'PagesHomeLoadingList';

interface QuickAction {
  description: string;
  disabled?: boolean;
  icon: LucideIcon;
  key: string;
  onClick: () => void;
  title: string;
}

const PagesHome = memo(() => {
  const { t } = useTranslation(['file', 'common']);
  const { message } = App.useApp();
  const { allowed: canCreate } = usePermission('create_content');
  const imageInputRef = useRef<HTMLInputElement>(null);
  const mediaInputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState('');
  const [creating, setCreating] = useState(false);
  const [sortDescending, setSortDescending] = useState(true);

  const useFetchDocuments = usePageStore((s) => s.useFetchDocuments);
  useFetchDocuments();

  const [
    documents,
    documentsCount,
    isLoading,
    createPage,
    refreshDocuments,
    setSelectedPageId,
    showOnlyPagesNotInLibrary,
    setShowOnlyPagesNotInLibrary,
  ] = usePageStore((s) => [
    pageSelectors.getFilteredDocuments(s),
    pageSelectors.filteredDocumentsCount(s),
    pageSelectors.isDocumentsLoading(s),
    s.createPage,
    s.refreshDocuments,
    s.setSelectedPageId,
    s.showOnlyPagesNotInLibrary,
    s.setShowOnlyPagesNotInLibrary,
  ]);

  const visibleDocuments = useMemo(() => {
    const sorted = [...documents].sort((a, b) => {
      const first = new Date(a.updatedAt ?? a.createdAt ?? 0).getTime();
      const second = new Date(b.updatedAt ?? b.createdAt ?? 0).getTime();
      return sortDescending ? second - first : first - second;
    });

    return sorted.slice(0, MAX_VISIBLE_NOTES);
  }, [documents, sortDescending]);

  const hasDraft = draft.trim().length > 0;

  const handleCreateNote = useCallback(async () => {
    const content = draft.trim();
    if (!content || creating || !canCreate) return;

    setCreating(true);
    try {
      const title = normalizeTitle(content, t('pageList.untitled'));
      const document = await createPage({ content, title });
      await refreshDocuments();
      setDraft('');
      setSelectedPageId(document.id);
    } catch (error) {
      console.error('Failed to create note:', error);
      message.error(t('pageHome.composer.createError'));
    } finally {
      setCreating(false);
    }
  }, [canCreate, createPage, creating, draft, message, refreshDocuments, setSelectedPageId, t]);

  const handleDraftKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault();
        void handleCreateNote();
      }
    },
    [handleCreateNote],
  );

  const insertDraftBlock = useCallback((block: string) => {
    setDraft((current) => appendDraftBlock(current, block));
  }, []);

  const handleAttachmentChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>, type: 'image' | 'media') => {
      const files = Array.from(event.target.files ?? []);
      if (files.length === 0) return;

      const block =
        type === 'image'
          ? files.map((file) => `![${file.name}](${file.name})`).join('\n')
          : files.map((file) => `- ${file.name}`).join('\n');

      insertDraftBlock(block);
      message.info(t('pageHome.actions.addedToDraft'));
      event.target.value = '';
    },
    [insertDraftBlock, message, t],
  );

  const notifyUnsupported = useCallback(() => {
    message.info(t('pageHome.actions.unsupported'));
  }, [message, t]);

  const quickActions = useMemo<QuickAction[]>(
    () => [
      {
        description: t('pageHome.actions.voice.desc'),
        icon: Mic,
        key: 'voice',
        title: t('pageHome.actions.voice.title'),
        onClick: notifyUnsupported,
      },
      {
        description: t('pageHome.actions.meeting.desc'),
        icon: UsersRound,
        key: 'meeting',
        title: t('pageHome.actions.meeting.title'),
        onClick: notifyUnsupported,
      },
      {
        description: t('pageHome.actions.image.desc'),
        icon: ImageIcon,
        key: 'image',
        title: t('pageHome.actions.image.title'),
        onClick: () => imageInputRef.current?.click(),
      },
      {
        description: t('pageHome.actions.link.desc'),
        icon: LinkIcon,
        key: 'link',
        title: t('pageHome.actions.link.title'),
        onClick: () => insertDraftBlock('[Link title](https://)'),
      },
      {
        description: t('pageHome.actions.media.desc'),
        icon: Volume2,
        key: 'media',
        title: t('pageHome.actions.media.title'),
        onClick: () => mediaInputRef.current?.click(),
      },
    ],
    [insertDraftBlock, notifyUnsupported, t],
  );

  const handleRefresh = useCallback(async () => {
    try {
      await refreshDocuments();
    } catch (error) {
      console.error('Failed to refresh notes:', error);
      message.error(t('pageHome.list.refreshError'));
    }
  }, [message, refreshDocuments, t]);

  return (
    <div className={styles.content}>
      <Flexbox className={styles.contentInner} gap={28}>
        <Flexbox className={styles.composer}>
          <TextArea
            className={styles.composerTextarea}
            disabled={!canCreate || creating}
            placeholder={t('pageHome.composer.placeholder')}
            value={draft}
            variant={'borderless'}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleDraftKeyDown}
          />
          <Flexbox horizontal align={'center'} className={styles.composerTools} gap={10}>
            <Flexbox horizontal align={'center'} gap={4}>
              <ActionIcon
                className={styles.toolbarIcon}
                icon={ImageIcon}
                size={'small'}
                title={t('pageHome.toolbar.image')}
                onClick={() => imageInputRef.current?.click()}
              />
              <div className={styles.separator} />
              <ActionIcon
                className={styles.toolbarIcon}
                icon={Bold}
                size={'small'}
                title={t('pageHome.toolbar.bold')}
                onClick={() => insertDraftBlock('**Text**')}
              />
              <ActionIcon
                className={styles.toolbarIcon}
                icon={Underline}
                size={'small'}
                title={t('pageHome.toolbar.underline')}
                onClick={() => insertDraftBlock('<u>Text</u>')}
              />
              <ActionIcon
                className={styles.toolbarIcon}
                icon={Italic}
                size={'small'}
                title={t('pageHome.toolbar.italic')}
                onClick={() => insertDraftBlock('*Text*')}
              />
              <div className={styles.separator} />
              <ActionIcon
                className={styles.toolbarIcon}
                icon={ListOrdered}
                size={'small'}
                title={t('pageHome.toolbar.orderedList')}
                onClick={() => insertDraftBlock('1. ')}
              />
              <ActionIcon
                className={styles.toolbarIcon}
                icon={List}
                size={'small'}
                title={t('pageHome.toolbar.bulletList')}
                onClick={() => insertDraftBlock('- ')}
              />
            </Flexbox>
            <Flexbox horizontal align={'center'} gap={10} style={{ marginInlineStart: 'auto' }}>
              <ActionIcon
                className={styles.toolbarIcon}
                icon={Expand}
                size={'small'}
                title={t('pageHome.toolbar.expand')}
              />
              <ActionIcon
                className={styles.toolbarIcon}
                icon={Mic}
                size={'small'}
                title={t('pageHome.toolbar.voice')}
                onClick={notifyUnsupported}
              />
              <ActionIcon
                className={styles.sendButton}
                disabled={!hasDraft || creating || !canCreate}
                icon={SendHorizontal}
                loading={creating}
                title={t('pageHome.composer.submit')}
                onClick={() => void handleCreateNote()}
              />
            </Flexbox>
          </Flexbox>
        </Flexbox>

        <Flexbox gap={14}>
          <Text className={styles.sectionTitle}>{t('pageHome.actions.title')}</Text>
          <div className={styles.quickActionGrid}>
            {quickActions.map((action) => (
              <button
                className={cx(styles.quickAction, action.disabled && styles.disabledCard)}
                disabled={action.disabled}
                key={action.key}
                type="button"
                onClick={action.onClick}
              >
                <span className={styles.quickActionIcon}>
                  <Icon icon={action.icon} size={26} />
                </span>
                <Text strong>{action.title}</Text>
                <Text type={'secondary'}>{action.description}</Text>
              </button>
            ))}
          </div>
        </Flexbox>

        <Flexbox gap={12}>
          <Flexbox horizontal align={'center'} gap={12}>
            <Text className={styles.sectionTitle}>{t('pageHome.list.title')}</Text>
            <Tag>{documentsCount}</Tag>
            <ActionIcon
              className={styles.headerAction}
              icon={RefreshCw}
              size={'small'}
              title={t('pageHome.list.refresh')}
              onClick={() => void handleRefresh()}
            />
            <Flexbox horizontal align={'center'} gap={6} style={{ marginInlineStart: 'auto' }}>
              <ActionIcon
                active={showOnlyPagesNotInLibrary}
                className={styles.headerAction}
                icon={Filter}
                size={'small'}
                title={t('pageHome.list.filter')}
                onClick={() => setShowOnlyPagesNotInLibrary(!showOnlyPagesNotInLibrary)}
              />
              <ActionIcon
                className={styles.headerAction}
                icon={ArrowDownUp}
                size={'small'}
                title={t('pageHome.list.sort')}
                onClick={() => setSortDescending((current) => !current)}
              />
            </Flexbox>
          </Flexbox>

          <Text strong type={'secondary'}>
            {t('pageHome.list.recentGroup')}
          </Text>

          {isLoading ? (
            <LoadingList />
          ) : visibleDocuments.length === 0 ? (
            <Center className={styles.empty}>{t('pageHome.list.empty')}</Center>
          ) : (
            <Flexbox className={styles.noteList} gap={16}>
              {visibleDocuments.map((document) => {
                const updatedAt = getTimestamp(document.updatedAt);
                const wordCount = getWordCount(document.content);

                return (
                  <button
                    className={styles.noteCard}
                    key={document.id}
                    type="button"
                    onClick={() => setSelectedPageId(document.id)}
                  >
                    <Flexbox gap={16}>
                      <Flexbox horizontal align={'center'} gap={12}>
                        <Text className={styles.noteTitle}>
                          {document.title || t('pageList.untitled')}
                        </Text>
                        <Flexbox horizontal align={'center'} gap={8} style={{ marginInlineStart: 'auto' }}>
                          <Icon className={styles.noteMeta} icon={CalendarDays} size={16} />
                          <Icon className={styles.noteMeta} icon={MoreHorizontal} size={18} />
                        </Flexbox>
                      </Flexbox>
                      <Flexbox
                        horizontal
                        align={'center'}
                        className={styles.noteAudioBar}
                        gap={10}
                        padding={'10px 14px'}
                      >
                        <Icon className={styles.noteMeta} icon={PlayCircle} size={24} />
                        <Text className={styles.noteMeta}>
                          {t('pageHome.note.wordCount', { count: wordCount })}
                        </Text>
                        <Text className={styles.noteMeta} style={{ marginInlineStart: 'auto' }}>
                          {document.fileType === CUSTOM_DOCUMENT_FILE_TYPE
                            ? t('pageHome.note.source')
                            : document.fileType}
                        </Text>
                      </Flexbox>
                      <Text className={styles.noteExcerpt}>
                        {getNotePreview(document, t('pageHome.note.emptyPreview'))}
                      </Text>
                      <Flexbox horizontal align={'center'} gap={8} wrap={'wrap'}>
                        <Tag>
                          {document.sourceType === DocumentSourceType.EDITOR
                            ? t('pageHome.note.type.note')
                            : t('pageHome.note.type.file')}
                        </Tag>
                        <Tag>{t('pageHome.note.type.ai')}</Tag>
                        {updatedAt && (
                          <Text className={styles.noteMeta} style={{ marginInlineStart: 'auto' }}>
                            <Icon icon={Clock3} size={14} /> {updatedAt}
                          </Text>
                        )}
                      </Flexbox>
                    </Flexbox>
                  </button>
                );
              })}
            </Flexbox>
          )}
        </Flexbox>

        <input
          multiple
          accept="image/*"
          className={styles.attachmentInput}
          ref={imageInputRef}
          type="file"
          onChange={(event) => handleAttachmentChange(event, 'image')}
        />
        <input
          multiple
          accept="audio/*,video/*"
          className={styles.attachmentInput}
          ref={mediaInputRef}
          type="file"
          onChange={(event) => handleAttachmentChange(event, 'media')}
        />
      </Flexbox>
    </div>
  );
});

PagesHome.displayName = 'PagesHome';

export default PagesHome;
