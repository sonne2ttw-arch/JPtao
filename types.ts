
export enum Platform {
  MERCARI = 'mercari',
  YAHOO_FLEA = 'yahoo_flea',
  YAHOO_AUCTION = 'yahoo_auction',
  SURUGAYA = 'surugaya',
  RAKUTEN = 'rakuten',
  BOOTH = 'booth',
  MANDARAKE = 'mandarake',
  TORANOANA = 'toranoana',
}

export enum ShippingMethod {
  EMS = 'EMS',
  TAX_FREE = 'TAX_FREE', // 包税
}

export enum ItemStatus {
  ORDERED = 'ordered',       // 已下单，等待入库
  ARRIVED = 'arrived',       // 已入库，可操作
  SHIPPED = 'shipped',       // 已发货
}

export type CurrencyCode = 'CNY' | 'USD' | 'JPY' | 'KRW' | 'AUD' | 'THB';

export interface Product {
  id: string;
  title: string;
  priceJpy: number;
  imageUrl: string;
  platform: Platform;
  condition: string;
  sellerName?: string;
  description?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface WarehouseItem extends CartItem {
  purchaseDate: string;
  status: ItemStatus;
  weightEstimate?: number; // Grams
}

export interface Shipment {
  id: string;
  items: WarehouseItem[];
  shippingMethod: ShippingMethod;
  trackingNumber?: string;
  totalCost: number;
  services: string[];
  date: string;
}

export interface User {
  id: string;
  memberId: string; // 随机不重复的会员ID
  name: string;
  email: string;
  balance: number;
  auctionDeposit: number; // 拍卖保证金
  coupons: Coupon[];
  wishlist: Product[];
  warehouse: WarehouseItem[];
  shipments: Shipment[];
  
  // Membership System
  points: number;           // 积分 (来自签到)
  totalSpending: number;    // 总消费 (JPY)
  level: number;            // 1: Bronze, 2: Silver, 3: Gold, 4: Platinum, 5: Diamond
  lastCheckInDate?: string; // ISO Date string YYYY-MM-DD
}

export interface Coupon {
  id: string;
  code: string;
  discountAmount: number; // In JPY
  description: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'seller';
  text: string;
  timestamp: Date;
}
