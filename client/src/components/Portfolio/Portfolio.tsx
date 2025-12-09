import React, { useState } from 'react';
import { usePortfolio } from '../../contexts/PortfolioContext';
import { useNavigate } from 'react-router-dom';
import styles from './Portfolio.module.css';

const Portfolio: React.FC = () => {
  const { portfolio, loading, removeFromPortfolio } = usePortfolio();
  const navigate = useNavigate();
  const [removing, setRemoving] = useState<number | null>(null);

  const handleRemove = async (id: number) => {
    if (!confirm('Удалить актив из портфеля?')) return;

    setRemoving(id);
    try {
      await removeFromPortfolio(id);
    } catch (error) {
      console.error('Ошибка при удалении:', error);
    } finally {
      setRemoving(null);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Загрузка портфеля...</div>;
  }

  if (!portfolio || portfolio.items.length === 0) {
    return (
      <div className={styles.empty}>
        <h2>Портфель пуст</h2>
        <p>Добавьте активы в портфель на главной странице</p>
        <button onClick={() => navigate('/dashboard')} className={styles.button}>
          Перейти к активам
        </button>
      </div>
    );
  }

  const formatPrice = (price: number, type: string) => {
    if (type === 'crypto') {
      return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    }
    if (type === 'currency') {
      return price.toLocaleString('ru-RU', { minimumFractionDigits: 4 });
    }
    return `${price.toLocaleString('ru-RU', { minimumFractionDigits: 2 })}₽`;
  };

  return (
    <div className={styles.portfolio}>
      <header className={styles.header}>
        <h1>Мой портфель</h1>
        <div className={styles.summary}>
          <div className={styles.summaryItem}>
            <span className={styles.label}>Общая стоимость:</span>
            <span className={styles.value}>
              {portfolio.totalValue.toLocaleString('ru-RU', {
                style: 'currency',
                currency: 'RUB',
                minimumFractionDigits: 2
              })}
            </span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.label}>Изменение:</span>
            <span
              className={`${styles.value} ${
                portfolio.totalChange >= 0 ? styles.positive : styles.negative
              }`}
            >
              {portfolio.totalChange >= 0 ? '+' : ''}
              {portfolio.totalChangePercent.toFixed(2)}%
            </span>
          </div>
        </div>
      </header>

      <div className={styles.items}>
        {portfolio.items.map((item) => {
          if (!item.asset) {
            return null; 
          }

          const quantity = parseFloat(item.quantity?.toString() || '0');
          const currentPrice = parseFloat(item.asset.currentPrice?.toString() || '0');
          const change24h = parseFloat(item.asset.change24h?.toString() || '0');
          
          const assetValue = quantity * currentPrice;
          const assetChange = assetValue * (change24h / 100);

          return (
            <div key={item.id} className={styles.item}>
              <div className={styles.itemHeader}>
                <div className={styles.assetInfo}>
                  <span className={styles.symbol}>{item.asset.symbol || 'N/A'}</span>
                  <span className={styles.name}>{item.asset.name || 'Неизвестный актив'}</span>
                </div>
                <button
                  onClick={() => handleRemove(item.id)}
                  disabled={removing === item.id}
                  className={styles.removeButton}
                >
                  {removing === item.id ? '...' : '✕'}
                </button>
              </div>
              <div className={styles.itemDetails}>
                <div className={styles.detail}>
                  <span>Количество:</span>
                  <span>{quantity.toLocaleString('ru-RU')}</span>
                </div>
                <div className={styles.detail}>
                  <span>Текущая цена:</span>
                  <span>{formatPrice(currentPrice, item.asset.type || 'stock')}</span>
                </div>
                <div className={styles.detail}>
                  <span>Стоимость:</span>
                  <span>
                    {assetValue.toLocaleString('ru-RU', {
                      style: 'currency',
                      currency: 'RUB',
                      minimumFractionDigits: 2
                    })}
                  </span>
                </div>
                <div className={styles.detail}>
                  <span>Изменение:</span>
                  <span
                    className={
                      assetChange >= 0 ? styles.positive : styles.negative
                    }
                  >
                    {assetChange >= 0 ? '+' : ''}
                    {assetChange.toLocaleString('ru-RU', {
                      style: 'currency',
                      currency: 'RUB',
                      minimumFractionDigits: 2
                    })}{' '}
                    ({change24h >= 0 ? '+' : ''}
                    {change24h.toFixed(2)}%)
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Portfolio;

