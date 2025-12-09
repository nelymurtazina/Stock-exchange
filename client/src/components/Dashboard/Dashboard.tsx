import React from 'react';
import { useAssets } from '../../contexts/AssetsContext';
import { usePortfolio } from '../../contexts/PortfolioContext';
import AssetTable from '../AssetTable/AssetTable';
import PriceChart from '../PriceChart/PriceChart';
import Notification from '../Notification/Notification';
import styles from './Dashboard.module.css';

const Dashboard: React.FC = () => {
  const { assets, loading, wsConnected } = useAssets();
  const { portfolio } = usePortfolio();

  const topGainers = [...assets]
    .filter(asset => asset && asset.change24h !== undefined && asset.change24h !== null)
    .sort((a, b) => Number(b.change24h) - Number(a.change24h))
    .slice(0, 3);

  const totalAssets = assets.length;
  const onlineApis = wsConnected ? 3 : 0;

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <h1>Система мониторинга финансовых активов</h1>
        <div className={styles.status}>
          <span className={wsConnected ? styles.online : styles.offline}>
            {wsConnected ? '🟢 Онлайн' : '🔴 Офлайн'}
          </span>
        </div>
      </header>

      <div className={styles.grid}>
        <section className={styles.portfolio}>
          <h2>Портфель</h2>
          {portfolio && portfolio.totalValue !== undefined ? (
            <>
              <div className={styles.portfolioValue}>
                <span className={styles.label}>Стоимость:</span>
                <span className={styles.value}>
                  {Number(portfolio.totalValue).toLocaleString('ru-RU', {
                    style: 'currency',
                    currency: 'RUB',
                    minimumFractionDigits: 2
                  })}
                </span>
              </div>
              <div className={styles.portfolioChange}>
                <span className={styles.label}>Изменение:</span>
                <span
                  className={`${styles.value} ${
                    Number(portfolio.totalChange) >= 0 ? styles.positive : styles.negative
                  }`}
                >
                  {Number(portfolio.totalChange) >= 0 ? '+' : ''}
                  {Number(portfolio.totalChangePercent || 0).toFixed(2)}%
                </span>
              </div>
            </>
          ) : (
            <p>Портфель пуст</p>
          )}
        </section>

        <section className={styles.leaders}>
          <h2>Лидеры роста</h2>
          <ul className={styles.leadersList}>
            {topGainers.map((asset, index) => (
              <li key={asset.id} className={styles.leaderItem}>
                <span className={styles.rank}>{index + 1}.</span>
                <span className={styles.symbol}>{asset.symbol}</span>
                <span className={styles.change}>+{Number(asset.change24h || 0).toFixed(2)}%</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.stats}>
          <h2>Общая статистика</h2>
          <div className={styles.statsItem}>
            <span>Онлайн:</span>
            <span>{onlineApis} API</span>
          </div>
          <div className={styles.statsItem}>
            <span>Активов:</span>
            <span>{totalAssets}</span>
          </div>
        </section>
      </div>

      <section className={styles.assetsSection}>
        <h2>Активы</h2>
        {loading ? (
          <div className={styles.loading}>Загрузка...</div>
        ) : (
          <AssetTable />
        )}
      </section>

      <section className={styles.chartsSection}>
        <h2>Графики и аналитика</h2>
        <div className={styles.chartsGrid}>
          <PriceChart title="Динамика портфеля" />
          <PriceChart title="Доли активов" type="pie" />
        </div>
      </section>

      <Notification />
    </div>
  );
};

export default Dashboard;