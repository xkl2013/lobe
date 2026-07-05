import { createStaticStyles } from 'antd-style';

export const styles = createStaticStyles(({ css, cssVar }) => ({
  actionButton: css`
    flex-shrink: 0;
  `,
  agentGrid: css`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;

    @media (max-width: 720px) {
      grid-template-columns: 1fr;
    }
  `,
  agentTile: css`
    min-width: 0;
    padding: 12px;
    border: 1px solid ${cssVar.colorBorderSecondary};
    border-radius: 8px;
    background: ${cssVar.colorFillQuaternary};
  `,
  card: css`
    min-width: 0;
    padding: 14px;
    border: 1px solid ${cssVar.colorBorderSecondary};
    border-radius: 8px;
    background: ${cssVar.colorBgContainer};
  `,
  decisionTabs: css`
    width: 100%;
  `,
  detailGrid: css`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;

    @media (max-width: 720px) {
      grid-template-columns: 1fr;
    }
  `,
  emptyPanel: css`
    padding: 24px 12px;
    border: 1px dashed ${cssVar.colorBorder};
    border-radius: 8px;
    background: ${cssVar.colorFillQuaternary};
    text-align: center;
  `,
  metricGrid: css`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;

    @media (max-width: 1080px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @media (max-width: 720px) {
      grid-template-columns: 1fr;
    }
  `,
  noteEditor: css`
    width: 100%;
  `,
  page: css`
    overflow: auto;
    height: 100%;
    background: ${cssVar.colorBgLayout};
  `,
  pageInner: css`
    width: min(100%, 1440px);
    min-width: min(760px, calc(100vw - 32px));
    margin: 0 auto;
    padding: 24px;

    @media (max-width: 720px) {
      padding: 16px;
    }
  `,
  ruleList: css`
    margin: 0;
    padding-inline-start: 18px;
    color: ${cssVar.colorTextSecondary};

    li + li {
      margin-block-start: 6px;
    }
  `,
  section: css`
    min-width: 0;
  `,
  sectionHeader: css`
    min-width: 0;
  `,
  statusDot: css`
    width: 8px;
    height: 8px;
    flex-shrink: 0;
    border-radius: 999px;
    background: ${cssVar.colorTextQuaternary};
  `,
  statusDotHigh: css`
    background: ${cssVar.colorError};
  `,
  statusDotLow: css`
    background: ${cssVar.colorSuccess};
  `,
  statusDotMedium: css`
    background: ${cssVar.colorWarning};
  `,
  stockButton: css`
    width: 100%;
    min-height: 92px;
    padding: 12px;
    border: 1px solid ${cssVar.colorBorderSecondary};
    border-radius: 8px;
    background: ${cssVar.colorBgContainer};
    color: inherit;
    cursor: pointer;
    text-align: start;
    transition:
      border-color 120ms ease,
      background 120ms ease;

    &:hover {
      border-color: ${cssVar.colorPrimary};
      background: ${cssVar.colorFillQuaternary};
    }
  `,
  stockButtonActive: css`
    border-color: ${cssVar.colorPrimary};
    background: ${cssVar.colorFillSecondary};
  `,
  taskGrid: css`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  `,
  workspaceGrid: css`
    display: grid;
    grid-template-columns: minmax(260px, 320px) minmax(0, 1fr) minmax(300px, 360px);
    gap: 16px;
    align-items: start;

    @media (max-width: 1180px) {
      grid-template-columns: minmax(240px, 300px) minmax(0, 1fr);
    }

    @media (max-width: 860px) {
      grid-template-columns: 1fr;
    }
  `,
  wideOnMedium: css`
    @media (max-width: 1180px) and (min-width: 861px) {
      grid-column: 1 / -1;
    }
  `,
}));
