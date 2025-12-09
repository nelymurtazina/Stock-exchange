export type AssetType = 'stock' | 'crypto' | 'currency';

export interface Asset {
  id: number;
  symbol: string;
  name: string;
  type: AssetType;
  currentPrice: number;
  change24h: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AssetPrice {
  id: number;
  assetId: number;
  price: number;
  timestamp: string;
  asset?: Asset;
}

export interface PriceUpdate {
  symbol: string;
  price: number;
  change: number;
}

export interface WebSocketMessage {
  type: 'connected' | 'price_update' | 'subscribed';
  data?: PriceUpdate[];
  message?: string;
  timestamp?: string;
}


