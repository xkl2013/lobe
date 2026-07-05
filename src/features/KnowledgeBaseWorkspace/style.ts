import { createStaticStyles, cssVar } from 'antd-style';

export const styles = createStaticStyles(({ css }) => ({
  card: css`
    cursor: pointer;

    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: space-between;

    min-height: 180px;
    padding: 24px;
    border: 1px solid ${cssVar.colorBorderSecondary};
    border-radius: ${cssVar.borderRadius};

    color: inherit;
    font: inherit;
    text-align: start;

    background: ${cssVar.colorBgContainer};
    appearance: none;

    transition:
      border-color 0.2s ease,
      background 0.2s ease,
      box-shadow 0.2s ease,
      transform 0.2s ease;

    &:hover {
      border-color: ${cssVar.colorPrimaryBorder};
      box-shadow: ${cssVar.boxShadowTertiary};
      transform: translateY(-1px);
    }

    &:focus-visible {
      outline: 2px solid ${cssVar.colorPrimary};
      outline-offset: 2px;
    }
  `,
  cardDescription: css`
    overflow: hidden;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    min-height: 44px;
  `,
  cardGrid: css`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 16px;
  `,
  cardMeta: css`
    min-width: 0;
    color: ${cssVar.colorTextDescription};
  `,
  container: css`
    overflow: auto;
    width: 100%;
    height: 100%;
    background: ${cssVar.colorBgContainer};
  `,
  content: css`
    width: min(1120px, 100%);
    margin: 0 auto;
    padding-block: 40px 64px;
    padding-inline: 40px;

    @media (max-width: 768px) {
      padding-block: 28px 40px;
      padding-inline: 20px;
    }
  `,
  createCard: css`
    align-items: center;
    justify-content: center;

    min-height: 180px;
    border-style: dashed;

    color: ${cssVar.colorTextSecondary};
    background: ${cssVar.colorFillQuaternary};

    &:disabled {
      cursor: not-allowed;
      opacity: 0.55;
      transform: none;
      box-shadow: none;
    }
  `,
  emptyPanel: css`
    display: flex;
    align-items: center;
    justify-content: center;

    min-height: 280px;
    padding: 40px;
    border: 1px dashed ${cssVar.colorBorderSecondary};
    border-radius: ${cssVar.borderRadius};

    background: ${cssVar.colorFillQuaternary};
  `,
  iconBox: css`
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;

    width: 40px;
    height: 40px;
    border-radius: ${cssVar.borderRadius};

    background: ${cssVar.colorFillSecondary};
  `,
  metaIcon: css`
    color: ${cssVar.colorTextDescription};
  `,
  skeletonCard: css`
    min-height: 180px;
    padding: 24px;
    border: 1px solid ${cssVar.colorBorderSecondary};
    border-radius: ${cssVar.borderRadius};
    background: ${cssVar.colorBgContainer};
  `,
  tabHeader: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;

    @media (max-width: 768px) {
      flex-direction: column;
      align-items: stretch;
    }
  `,
}));
