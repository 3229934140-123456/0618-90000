import type { User, Item, Category, Order, Message, Wanted, Review } from '../../shared/types.js';
import { conditionLabels, orderStatusLabels } from '../../shared/types.js';

export function formatUser(row: Record<string, unknown>): User {
  return {
    id: row.id as number,
    username: row.username as string,
    nickname: row.nickname as string,
    avatar: (row.avatar as string) || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default',
    phone: row.phone as string | undefined,
    creditScore: row.credit_score as number,
    tradeCount: row.trade_count as number,
    bio: (row.bio as string) || '',
    location: (row.location as string) || '',
    createdAt: (row.created_at as string) || '',
  };
}

export function formatCategory(row: Record<string, unknown>): Category {
  return {
    id: row.id as number,
    name: row.name as string,
    icon: (row.icon as string) || '',
    parentId: row.parent_id as number | undefined,
  };
}

export function formatItem(
  row: Record<string, unknown>,
  seller?: User,
  categoryName?: string,
  distance?: number
): Item {
  const condition = row.condition as Item['condition'];
  return {
    id: row.id as number,
    title: row.title as string,
    description: (row.description as string) || '',
    price: Number(row.price),
    originalPrice: row.original_price ? Number(row.original_price) : undefined,
    condition,
    conditionText: conditionLabels[condition] || condition,
    categoryId: row.category_id as number,
    categoryName: categoryName || '',
    images: JSON.parse((row.images as string) || '[]') as string[],
    sellerId: row.seller_id as number,
    seller: seller!,
    tradeType: row.trade_type as Item['tradeType'],
    location: (row.location as string) || '',
    latitude: row.latitude as number | undefined,
    longitude: row.longitude as number | undefined,
    distance,
    viewCount: row.view_count as number,
    status: row.status as Item['status'],
    createdAt: (row.created_at as string) || '',
  };
}

export function formatOrder(
  row: Record<string, unknown>,
  item?: Item,
  buyer?: User,
  seller?: User
): Order {
  const status = row.status as Order['status'];
  return {
    id: row.id as number,
    itemId: row.item_id as number,
    item: item!,
    buyerId: row.buyer_id as number,
    buyer: buyer!,
    sellerId: row.seller_id as number,
    seller: seller!,
    price: Number(row.price),
    tradeType: row.trade_type as 'meetup' | 'shipping',
    status,
    statusText: orderStatusLabels[status] || status,
    meetupLocation: row.meetup_location as string | undefined,
    meetupTime: row.meetup_time as string | undefined,
    trackingNumber: row.tracking_number as string | undefined,
    address: row.address as string | undefined,
    createdAt: (row.created_at as string) || '',
    paidAt: row.paid_at as string | undefined,
    shippedAt: row.shipped_at as string | undefined,
    deliveredAt: row.delivered_at as string | undefined,
    completedAt: row.completed_at as string | undefined,
  };
}

export function formatMessage(
  row: Record<string, unknown>,
  sender?: User,
  receiver?: User,
  item?: Item
): Message {
  return {
    id: row.id as number,
    senderId: row.sender_id as number,
    sender: sender!,
    receiverId: row.receiver_id as number,
    receiver: receiver!,
    itemId: row.item_id as number | undefined,
    item,
    content: row.content as string,
    type: row.type as Message['type'],
    offerPrice: row.offer_price ? Number(row.offer_price) : undefined,
    isRead: Boolean(row.is_read),
    createdAt: (row.created_at as string) || '',
  };
}

export function formatWanted(
  row: Record<string, unknown>,
  user?: User,
  categoryName?: string
): Wanted {
  return {
    id: row.id as number,
    userId: row.user_id as number,
    user: user!,
    title: row.title as string,
    description: (row.description as string) || '',
    categoryId: row.category_id as number,
    categoryName: categoryName || '',
    budget: Number(row.budget),
    location: (row.location as string) || '',
    status: row.status as Wanted['status'],
    createdAt: (row.created_at as string) || '',
  };
}

export function formatReview(
  row: Record<string, unknown>,
  fromUser?: User
): Review {
  return {
    id: row.id as number,
    orderId: row.order_id as number,
    fromUserId: row.from_user_id as number,
    fromUser: fromUser!,
    toUserId: row.to_user_id as number,
    rating: row.rating as number,
    content: (row.content as string) || '',
    createdAt: (row.created_at as string) || '',
  };
}

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
