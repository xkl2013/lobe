'use client';

import { Alert, Flexbox, Icon, SearchBar, Tag, Text, TextArea } from '@lobehub/ui';
import { Button, Tabs } from '@lobehub/ui/base-ui';
import {
  Activity,
  AlertTriangle,
  Bell,
  Bot,
  CalendarClock,
  CheckCircle2,
  CirclePause,
  CirclePlay,
  ClipboardList,
  FileText,
  LineChart,
  ListChecks,
  Plus,
  Search,
  ShieldCheck,
  Target,
  TrendingUp,
  WalletCards,
} from 'lucide-react';
import { memo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { investmentStocks, investmentStrategies } from './data';
import { styles } from './style';
import type {
  AutomationTaskStatus,
  InvestmentAutomationTask,
  InvestmentReviewNote,
  InvestmentStock,
  InvestmentStrategy,
  ReviewDecision,
} from './types';
import { useInvestmentWorkspace } from './useInvestmentWorkspace';

const riskClassName = {
  high: styles.statusDotHigh,
  low: styles.statusDotLow,
  medium: styles.statusDotMedium,
} satisfies Record<InvestmentStock['riskLevel'], string>;

type TaskActionStatus = 'paused' | 'running' | 'scheduled';

const taskActionStatus: Partial<Record<AutomationTaskStatus, TaskActionStatus>> = {
  paused: 'scheduled',
  running: 'paused',
  scheduled: 'running',
};

const taskActionLabelKey = {
  paused: 'task.action.paused',
  running: 'task.action.running',
  scheduled: 'task.action.scheduled',
} as const;

const runMessageCopyKey = {
  none: {
    desc: 'runMessage.none.desc',
    title: 'runMessage.none.title',
  },
  started: {
    desc: 'runMessage.started.desc',
    title: 'runMessage.started.title',
  },
} as const;

const decisionItems: Array<{
  key: ReviewDecision;
  labelKey: `review.decision.${ReviewDecision}`;
}> = [
  { key: 'watch', labelKey: 'review.decision.watch' },
  { key: 'hold', labelKey: 'review.decision.hold' },
  { key: 'adjust', labelKey: 'review.decision.adjust' },
  { key: 'exit', labelKey: 'review.decision.exit' },
];

const agentItems = [
  {
    descKey: 'agentPanel.market.desc',
    key: 'market',
    titleKey: 'agentPanel.market.title',
  },
  {
    descKey: 'agentPanel.company.desc',
    key: 'company',
    titleKey: 'agentPanel.company.title',
  },
  {
    descKey: 'agentPanel.risk.desc',
    key: 'risk',
    titleKey: 'agentPanel.risk.title',
  },
  {
    descKey: 'agentPanel.journal.desc',
    key: 'journal',
    titleKey: 'agentPanel.journal.title',
  },
] as const;

interface SectionTitleProps {
  desc?: string;
  icon: ReactNode;
  title: string;
}

const SectionTitle = memo<SectionTitleProps>(({ desc, icon, title }) => (
  <Flexbox className={styles.sectionHeader} gap={4}>
    <Flexbox horizontal align={'center'} gap={8}>
      {icon}
      <Text strong>{title}</Text>
    </Flexbox>
    {desc && (
      <Text fontSize={13} type={'secondary'}>
        {desc}
      </Text>
    )}
  </Flexbox>
));

SectionTitle.displayName = 'InvestmentSectionTitle';

interface MetricProps {
  icon: ReactNode;
  label: string;
  value: string;
}

const Metric = memo<MetricProps>(({ icon, label, value }) => (
  <Flexbox className={styles.card} gap={8}>
    <Flexbox horizontal align={'center'} gap={8}>
      {icon}
      <Text fontSize={13} type={'secondary'}>
        {label}
      </Text>
    </Flexbox>
    <Text fontSize={24} weight={700}>
      {value}
    </Text>
  </Flexbox>
));

Metric.displayName = 'InvestmentMetric';

interface StockItemProps {
  active: boolean;
  onSelect: (id: string) => void;
  stock: InvestmentStock;
}

const StockItem = memo<StockItemProps>(({ active, stock, onSelect }) => {
  const { t } = useTranslation('investment');

  return (
    <button
      className={`${styles.stockButton} ${active ? styles.stockButtonActive : ''}`}
      type="button"
      onClick={() => onSelect(stock.id)}
    >
      <Flexbox gap={8}>
        <Flexbox horizontal align={'center'} gap={8} justify={'space-between'}>
          <Flexbox horizontal align={'center'} gap={8} style={{ minWidth: 0 }}>
            <span className={`${styles.statusDot} ${riskClassName[stock.riskLevel]}`} />
            <Text ellipsis strong>
              {stock.symbol}
            </Text>
            <Text ellipsis type={'secondary'}>
              {stock.name}
            </Text>
          </Flexbox>
          <Tag size={'small'}>{t(`stock.status.${stock.status}`)}</Tag>
        </Flexbox>
        <Text ellipsis fontSize={13} type={'secondary'}>
          {stock.market} · {stock.sector}
        </Text>
        <Text fontSize={13}>{stock.signalSummary}</Text>
      </Flexbox>
    </button>
  );
});

StockItem.displayName = 'InvestmentStockItem';

interface DetailCellProps {
  label: string;
  value: string;
}

const DetailCell = memo<DetailCellProps>(({ label, value }) => (
  <Flexbox className={styles.card} gap={6}>
    <Text fontSize={12} type={'secondary'}>
      {label}
    </Text>
    <Text strong>{value}</Text>
  </Flexbox>
));

DetailCell.displayName = 'InvestmentDetailCell';

interface StrategyItemProps {
  active: boolean;
  onSelect: (id: string) => void;
  strategy: InvestmentStrategy;
}

const StrategyItem = memo<StrategyItemProps>(({ active, strategy, onSelect }) => {
  const { t } = useTranslation('investment');

  return (
    <button
      className={`${styles.stockButton} ${active ? styles.stockButtonActive : ''}`}
      type="button"
      onClick={() => onSelect(strategy.id)}
    >
      <Flexbox gap={8}>
        <Flexbox horizontal align={'center'} gap={8} justify={'space-between'}>
          <Text ellipsis strong>
            {strategy.name}
          </Text>
          <Tag size={'small'}>{t(`strategy.status.${strategy.status}`)}</Tag>
        </Flexbox>
        <Text ellipsis fontSize={13} type={'secondary'}>
          {strategy.market} · {strategy.timeframe}
        </Text>
        <Text fontSize={13}>{strategy.hypothesis}</Text>
      </Flexbox>
    </button>
  );
});

StrategyItem.displayName = 'InvestmentStrategyItem';

interface RuleListProps {
  items: string[];
}

const RuleList = memo<RuleListProps>(({ items }) => (
  <ul className={styles.ruleList}>
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
));

RuleList.displayName = 'InvestmentRuleList';

interface TaskCardProps {
  onUpdateStatus: (id: string, status: AutomationTaskStatus) => void;
  task: InvestmentAutomationTask;
}

const TaskCard = memo<TaskCardProps>(({ task, onUpdateStatus }) => {
  const { t } = useTranslation('investment');
  const nextStatus = taskActionStatus[task.status];

  return (
    <Flexbox className={styles.card} gap={12}>
      <Flexbox horizontal align={'flex-start'} gap={12} justify={'space-between'}>
        <Flexbox gap={4} style={{ minWidth: 0 }}>
          <Flexbox horizontal align={'center'} gap={8}>
            <Icon icon={Bot} size={16} />
            <Text ellipsis strong>
              {task.name}
            </Text>
          </Flexbox>
          <Text ellipsis fontSize={13} type={'secondary'}>
            {task.ownerAgent}
          </Text>
        </Flexbox>
        <Tag size={'small'}>{t(`task.status.${task.status}`)}</Tag>
      </Flexbox>
      <Text fontSize={13}>{task.output}</Text>
      <Flexbox gap={6}>
        <Text fontSize={12} type={'secondary'}>
          {t('task.scope')}: {task.scope}
        </Text>
        <Text fontSize={12} type={'secondary'}>
          {t('task.nextRun')}: {task.nextRun}
        </Text>
        <Text fontSize={12} type={'secondary'}>
          {task.cadence}
        </Text>
      </Flexbox>
      <RuleList items={task.checklist} />
      {nextStatus && (
        <Button
          block
          icon={<Icon icon={nextStatus === 'paused' ? CirclePause : CirclePlay} />}
          size={'small'}
          onClick={() => onUpdateStatus(task.id, nextStatus)}
        >
          {t(taskActionLabelKey[nextStatus])}
        </Button>
      )}
    </Flexbox>
  );
});

TaskCard.displayName = 'InvestmentTaskCard';

interface ReviewNoteProps {
  note: InvestmentReviewNote;
}

const ReviewNote = memo<ReviewNoteProps>(({ note }) => {
  const { t } = useTranslation('investment');

  return (
    <Flexbox className={styles.card} gap={8}>
      <Flexbox horizontal align={'center'} gap={8} justify={'space-between'}>
        <Text ellipsis strong>
          {note.title}
        </Text>
        <Tag size={'small'}>{t(`review.decision.${note.decision}`)}</Tag>
      </Flexbox>
      <Text fontSize={12} type={'secondary'}>
        {note.symbol} · {note.createdAt}
      </Text>
      <Text fontSize={13}>{note.content}</Text>
    </Flexbox>
  );
});

ReviewNote.displayName = 'InvestmentReviewNote';

const InvestmentWorkspace = memo(() => {
  const { t } = useTranslation('investment');
  const {
    activeStock,
    activeStrategy,
    addReviewNote,
    decision,
    draftNote,
    filteredStocks,
    lastRunMessage,
    query,
    runDueTasks,
    selectStock,
    selectStrategy,
    setDecision,
    setDraftNote,
    setQuery,
    state,
    taskSummary,
    updateTaskStatus,
  } = useInvestmentWorkspace();

  return (
    <div className={styles.page}>
      <Flexbox className={styles.pageInner} gap={16}>
        <Flexbox horizontal align={'flex-start'} gap={16} justify={'space-between'}>
          <Flexbox gap={6} style={{ minWidth: 0 }}>
            <Flexbox horizontal align={'center'} gap={10}>
              <Icon icon={LineChart} size={24} />
              <Text as={'h1'} fontSize={28} style={{ margin: 0 }} weight={700}>
                {t('title')}
              </Text>
            </Flexbox>
            <Text type={'secondary'}>{t('subtitle')}</Text>
          </Flexbox>
        <Button
          className={styles.actionButton}
          icon={<Icon icon={CirclePlay} />}
          type={'primary'}
          onClick={runDueTasks}
          >
            {t('action.runDueTasks')}
          </Button>
        </Flexbox>

        <Alert showIcon description={t('disclaimer.desc')} message={t('disclaimer.title')} />

        {lastRunMessage && (
          <Alert
            showIcon
            description={t(runMessageCopyKey[lastRunMessage].desc)}
            message={t(runMessageCopyKey[lastRunMessage].title)}
            type={lastRunMessage === 'started' ? 'success' : 'info'}
          />
        )}

        <div className={styles.metricGrid}>
          <Metric
            icon={<Icon icon={WalletCards} size={18} />}
            label={t('metric.watchlist')}
            value={String(investmentStocks.length)}
          />
          <Metric
            icon={<Icon icon={Target} size={18} />}
            label={t('metric.activeStrategies')}
            value={String(investmentStrategies.filter((item) => item.status === 'active').length)}
          />
          <Metric
            icon={<Icon icon={CalendarClock} size={18} />}
            label={t('metric.scheduledTasks')}
            value={String(taskSummary.scheduled)}
          />
          <Metric
            icon={<Icon icon={Activity} size={18} />}
            label={t('metric.runningTasks')}
            value={String(taskSummary.running)}
          />
        </div>

        <div className={styles.workspaceGrid}>
          <Flexbox className={styles.section} gap={14}>
            <SectionTitle
              desc={t('watchlist.desc')}
              icon={<Icon icon={TrendingUp} size={18} />}
              title={t('watchlist.title')}
            />
            <SearchBar
              allowClear
              placeholder={t('watchlist.search')}
              prefix={<Search size={16} />}
              value={query}
              onInputChange={(value) => setQuery(value)}
              onSearch={(value) => setQuery(value)}
            />
            <Flexbox gap={10}>
              {filteredStocks.length === 0 ? (
                <Flexbox className={styles.emptyPanel} gap={6}>
                  <Text strong>{t('watchlist.empty.title')}</Text>
                  <Text fontSize={13} type={'secondary'}>
                    {t('watchlist.empty.desc')}
                  </Text>
                </Flexbox>
              ) : (
                filteredStocks.map((stock) => (
                  <StockItem
                    active={stock.id === activeStock.id}
                    key={stock.id}
                    stock={stock}
                    onSelect={selectStock}
                  />
                ))
              )}
            </Flexbox>
          </Flexbox>

          <Flexbox gap={16}>
            <Flexbox className={styles.section} gap={14}>
              <SectionTitle
                desc={t('research.desc')}
                icon={<Icon icon={FileText} size={18} />}
                title={t('research.title')}
              />
              <Flexbox horizontal align={'center'} gap={12} justify={'space-between'}>
                <Flexbox gap={2} style={{ minWidth: 0 }}>
                  <Text fontSize={24} weight={700}>
                    {activeStock.symbol}
                  </Text>
                  <Text type={'secondary'}>{activeStock.name}</Text>
                </Flexbox>
                <Tag>{t(`risk.${activeStock.riskLevel}`)}</Tag>
              </Flexbox>
              <Text>{activeStock.thesis}</Text>
              <div className={styles.detailGrid}>
                <DetailCell label={t('stock.market')} value={activeStock.market} />
                <DetailCell label={t('stock.allocation')} value={activeStock.allocation} />
                <DetailCell label={t('stock.keyLevel')} value={activeStock.keyLevel} />
                <DetailCell label={t('stock.nextEvent')} value={activeStock.nextEvent} />
                <DetailCell label={t('stock.sector')} value={activeStock.sector} />
                <DetailCell
                  label={t('stock.status')}
                  value={t(`stock.status.${activeStock.status}`)}
                />
              </div>
            </Flexbox>

            <Flexbox className={styles.section} gap={14}>
              <SectionTitle
                desc={t('strategy.desc')}
                icon={<Icon icon={ClipboardList} size={18} />}
                title={t('strategy.title')}
              />
              <Flexbox gap={10}>
                {investmentStrategies.map((strategy) => (
                  <StrategyItem
                    active={strategy.id === activeStrategy.id}
                    key={strategy.id}
                    strategy={strategy}
                    onSelect={selectStrategy}
                  />
                ))}
              </Flexbox>
              <Flexbox className={styles.card} gap={12}>
                <Flexbox horizontal align={'center'} gap={12} justify={'space-between'}>
                  <Flexbox gap={2} style={{ minWidth: 0 }}>
                    <Text ellipsis fontSize={18} weight={700}>
                      {activeStrategy.name}
                    </Text>
                    <Text fontSize={13} type={'secondary'}>
                      {activeStrategy.market} · {activeStrategy.timeframe}
                    </Text>
                  </Flexbox>
                  <Tag>{t('strategy.confidence', { value: activeStrategy.confidence })}</Tag>
                </Flexbox>
                <Text>{activeStrategy.hypothesis}</Text>
                <Flexbox gap={10}>
                  <SectionTitle icon={<Icon icon={Plus} size={16} />} title={t('strategy.entry')} />
                  <RuleList items={activeStrategy.entryRules} />
                  <SectionTitle
                    icon={<Icon icon={CheckCircle2} size={16} />}
                    title={t('strategy.exit')}
                  />
                  <RuleList items={activeStrategy.exitRules} />
                  <SectionTitle
                    icon={<Icon icon={ShieldCheck} size={16} />}
                    title={t('strategy.riskRules')}
                  />
                  <RuleList items={activeStrategy.riskRules} />
                </Flexbox>
                <Alert
                  showIcon
                  description={activeStrategy.invalidation}
                  message={t('strategy.invalidation')}
                  type={'warning'}
                />
              </Flexbox>
            </Flexbox>

            <Flexbox className={styles.section} gap={14}>
              <SectionTitle
                desc={t('review.desc')}
                icon={<Icon icon={ListChecks} size={18} />}
                title={t('review.title')}
              />
              <Tabs
                activeKey={decision}
                className={styles.decisionTabs}
                items={decisionItems.map((item) => ({
                  key: item.key,
                  label: t(item.labelKey),
                }))}
                styles={{
                  list: { display: 'flex', width: '100%' },
                  tab: { flex: 1 },
                }}
                onChange={(key) => setDecision(key as ReviewDecision)}
              />
              <TextArea
                showCount
                className={styles.noteEditor}
                maxLength={800}
                placeholder={t('review.placeholder')}
                rows={4}
                value={draftNote}
                onChange={(event) => setDraftNote(event.target.value)}
              />
              <Button
                block
                disabled={!draftNote.trim()}
                icon={<Icon icon={Plus} />}
                onClick={addReviewNote}
              >
                {t('review.add')}
              </Button>
              <Flexbox gap={10}>
                {state.reviewNotes.map((note) => (
                  <ReviewNote key={note.id} note={note} />
                ))}
              </Flexbox>
            </Flexbox>
          </Flexbox>

          <Flexbox className={`${styles.section} ${styles.wideOnMedium}`} gap={14}>
            <SectionTitle
              desc={t('task.desc')}
              icon={<Icon icon={CalendarClock} size={18} />}
              title={t('task.title')}
            />
            <Flexbox className={styles.card} gap={8}>
              <Flexbox horizontal align={'center'} gap={8}>
                <Icon icon={AlertTriangle} size={16} />
                <Text strong>{t('guardrail.title')}</Text>
              </Flexbox>
              <Text fontSize={13} type={'secondary'}>
                {t('guardrail.desc')}
              </Text>
            </Flexbox>
            <div className={styles.taskGrid}>
              {state.automationTasks.map((task) => (
                <TaskCard key={task.id} task={task} onUpdateStatus={updateTaskStatus} />
              ))}
            </div>

            <Flexbox gap={10}>
              <SectionTitle
                desc={t('agentPanel.desc')}
                icon={<Icon icon={Bell} size={18} />}
                title={t('agentPanel.title')}
              />
              <div className={styles.agentGrid}>
                {agentItems.map((agent) => (
                  <Flexbox className={styles.agentTile} gap={6} key={agent.key}>
                    <Flexbox horizontal align={'center'} gap={8}>
                      <Icon icon={Bot} size={16} />
                      <Text strong>{t(agent.titleKey)}</Text>
                    </Flexbox>
                    <Text fontSize={13} type={'secondary'}>
                      {t(agent.descKey)}
                    </Text>
                  </Flexbox>
                ))}
              </div>
            </Flexbox>
          </Flexbox>
        </div>
      </Flexbox>
    </div>
  );
});

InvestmentWorkspace.displayName = 'InvestmentWorkspace';

export default InvestmentWorkspace;
