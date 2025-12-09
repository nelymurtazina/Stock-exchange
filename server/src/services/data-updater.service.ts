import { fetchMoexData } from './moex.service';
import { fetchCoinGeckoData } from './coingecko.service';
import { fetchCbrData } from './cbr.service';
import { broadcastPriceUpdate } from './websocket.service';

const UPDATE_INTERVAL = 30000; 

let updateInterval: NodeJS.Timeout | null = null;

export const startDataUpdater = () => {
  console.log('Запуск обновления данных...');

  updateAllData();

  updateInterval = setInterval(() => {
    updateAllData();
  }, UPDATE_INTERVAL);
};

export const stopDataUpdater = () => {
  if (updateInterval) {
    clearInterval(updateInterval);
    updateInterval = null;
    console.log('Обновление данных остановлено');
  }
};

const updateAllData = async () => {
  try {
    console.log('Начало обновления данных...');
    const startTime = Date.now();

    const [moexData, coingeckoData, cbrData] = await Promise.allSettled([
      fetchMoexData(),
      fetchCoinGeckoData(),
      fetchCbrData()
    ]);

    const allUpdates: any[] = [];

    if (moexData.status === 'fulfilled') {
      allUpdates.push(...moexData.value);
      console.log(`MOEX: обновлено ${moexData.value.length} акций`);
    } else {
      console.error('MOEX: ошибка обновления', moexData.reason);
    }

    if (coingeckoData.status === 'fulfilled') {
      allUpdates.push(...coingeckoData.value);
      console.log(`CoinGecko: обновлено ${coingeckoData.value.length} криптовалют`);
    } else {
      console.error('CoinGecko: ошибка обновления', coingeckoData.reason);
    }

    if (cbrData.status === 'fulfilled') {
      allUpdates.push(...cbrData.value);
      console.log(`ЦБ РФ: обновлено ${cbrData.value.length} валют`);
    } else {
      console.error('ЦБ РФ: ошибка обновления', cbrData.reason);
    }

    if (allUpdates.length > 0) {
      broadcastPriceUpdate(allUpdates);
    }

    const duration = Date.now() - startTime;
    console.log(`Обновление данных завершено за ${duration}ms`);
  } catch (error) {
    console.error('Ошибка при обновлении данных:', error);
  }
};


