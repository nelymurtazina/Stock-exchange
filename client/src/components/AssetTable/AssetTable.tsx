import React, { useState } from 'react';
import { useAssets } from '../../contexts/AssetsContext';
import { usePortfolio } from '../../contexts/PortfolioContext';
import { Asset } from '../../types/asset.types';
import styles from './AssetTable.module.css';

const AssetTable: React.FC = () => {
  const { assets } = useAssets();
  const { addToPortfolio } = usePortfolio();
  const [addingAsset, setAddingAsset] = useState<number | null>(null);
  const [quantity, setQuantity] = useState<{ [key: number]: string }>({});

  const handleAddToPortfolio = async (asset: Asset) => {
    const qty = parseFloat(quantity[asset.id] || '0');
    if (qty <= 0) {
      alert('Введите количество больше 0');
      return;
    }

    setAddingAsset(asset.id);
    try {
      await addToPortfolio(asset.id, qty);
      setQuantity({ ...quantity, [asset.id]: '' });
      alert('Актив добавлен в портфель');
    } catch (error) {
      console.error('Ошибка при добавлении в портфель:', error);
    } finally {
      setAddingAsset(null);
    }
  };

  const formatPrice = (price: number, type: string) => {
    if (type === 'crypto') {
      return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    if (type === 'currency') {
      return price.toLocaleString('ru-RU', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
    }
    return `${price.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}₽`;
  };

  const formatVolume = (_symbol: string, type: string) => {
    if (type === 'currency') return '-';
    return type === 'crypto' ? '24B' : '2.1M';
  };

  return (
    <div className={styles.tableContainer}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Актив</th>
            <th>Текущая</th>
            <th>Изменение</th>
            <th>Объем</th>
            <th>График (24ч)</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {assets.map((asset) => (
            <tr key={asset.id}>
              <td>
                <div className={styles.assetInfo}>
                  <span className={styles.symbol}>{asset.symbol}</span>
                  <span className={styles.name}>{asset.name}</span>
                </div>
              </td>
              <td className={styles.price}>{formatPrice(Number(asset.currentPrice || 0), asset.type)}</td>
              <td
                className={`${styles.change} ${
                  Number(asset.change24h || 0) >= 0 ? styles.positive : styles.negative
                }`}
              >
                {Number(asset.change24h || 0) >= 0 ? '+' : ''}
                {Number(asset.change24h || 0).toFixed(2)}%{' '}
                {Number(asset.change24h || 0) >= 0 ? '▲' : '▼'}
              </td>
              <td>{formatVolume(asset.symbol, asset.type)}</td>
              <td>
                <div className={styles.chartPreview}>
                  <div className={styles.miniChart}>
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div
                        key={i}
                        className={styles.chartBar}
                        style={{
                          height: `${50 + Math.random() * 50}%`,
                          backgroundColor:
                            Number(asset.change24h || 0) >= 0 ? '#4caf50' : '#f44336'
                        }}
                      />
                    ))}
                  </div>
                </div>
              </td>
              <td>
                <div className={styles.actions}>
                  <input
                    type="number"
                    placeholder="Кол-во"
                    value={quantity[asset.id] || ''}
                    onChange={(e) =>
                      setQuantity({ ...quantity, [asset.id]: e.target.value })
                    }
                    className={styles.quantityInput}
                    min="0"
                    step="0.01"
                  />
                  <button
                    onClick={() => handleAddToPortfolio(asset)}
                    disabled={addingAsset === asset.id}
                    className={styles.addButton}
                  >
                    {addingAsset === asset.id ? '...' : '+'}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AssetTable;

