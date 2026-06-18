export interface User {
  id: number;
  username: string;
  nickname: string;
  avatar: string;
  phone?: string;
  creditScore: number;
  tradeCount: number;
  bio: string;
  location: string;
  createdAt: string;
}

export type ItemCondition = 'new' | 'like-new' | 'good' | 'fair' | 'poor';

export const conditionLabels: Record<ItemCondition, string> = {
  'new': '全新',
  'like-new': '几乎全新',
  'good': '成色良好',
  'fair': '有使用痕迹',
  'poor': '成色较差'
};

export type TradeType = 'meetup' | 'shipping' | 'both';

export type ItemStatus = 'active' | 'sold' | 'offline';

export interface Item {
  id: number;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  condition: ItemCondition;
  conditionText: string;
  categoryId: number;
  categoryName: string;
  images: string[];
  sellerId: number;
  seller: User;
  tradeType: TradeType;
  location: string;
  latitude?: number;
  longitude?: number;
  distance?: number;
  viewCount: number;
  status: ItemStatus;
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  parentId?: number;
}

export type OrderStatus = 
  | 'pending' 
  | 'paid' 
  | 'shipped' 
  | 'delivered' 
  | 'completed' 
  | 'cancelled' 
  | 'refunding' 
  | 'refunded';

export const orderStatusLabels: Record<OrderStatus, string> = {
  'pending': '待付款',
  'paid': '已付款（待发货）',
  'shipped': '已发货',
  'delivered': '已送达',
  'completed': '已完成',
  'cancelled': '已取消',
  'refunding': '退款中',
  'refunded': '已退款'
};

export interface Order {
  id: number;
  itemId: number;
  item: Item;
  buyerId: number;
  buyer: User;
  sellerId: number;
  seller: User;
  price: number;
  tradeType: 'meetup' | 'shipping';
  status: OrderStatus;
  statusText: string;
  meetupLocation?: string;
  meetupTime?: string;
  trackingNumber?: string;
  address?: string;
  createdAt: string;
  paidAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  completedAt?: string;
}

export type MessageType = 'text' | 'offer' | 'system';

export interface Message {
  id: number;
  senderId: number;
  sender: User;
  receiverId: number;
  receiver: User;
  itemId?: number;
  item?: Item;
  content: string;
  type: MessageType;
  offerPrice?: number;
  isRead: boolean;
  createdAt: string;
}

export type WantedStatus = 'active' | 'closed';

export interface Wanted {
  id: number;
  userId: number;
  user: User;
  title: string;
  description: string;
  categoryId: number;
  categoryName: string;
  budget: number;
  location: string;
  status: WantedStatus;
  createdAt: string;
}

export interface Review {
  id: number;
  orderId: number;
  fromUserId: number;
  fromUser: User;
  toUserId: number;
  rating: number;
  content: string;
  createdAt: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface PaginationResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ItemListParams extends PaginationParams {
  categoryId?: number;
  keyword?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: ItemCondition;
  tradeType?: TradeType;
  distance?: number;
  sortBy?: 'latest' | 'price-asc' | 'price-desc' | 'distance';
}
