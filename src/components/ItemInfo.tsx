import { MapPin, Star, Shield, Clock, Truck, Handshake } from 'lucide-react';
import { conditionLabels } from '../../shared/types';
import type { ItemCondition, TradeType } from '../../shared/types';

interface ItemInfoProps {
  title: string;
  price: number;
  originalPrice?: number;
  condition: ItemCondition;
  tradeType: TradeType;
  location: string;
  viewCount: number;
  createdAt: string;
}

export default function ItemInfo({
  title,
  price,
  originalPrice,
  condition,
  tradeType,
  location,
  viewCount,
  createdAt,
}: ItemInfoProps) {
  const formatTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHours < 1) return '刚刚发布';
    if (diffHours < 24) return `${diffHours}小时前发布`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) return `${diffDays}天前发布`;
    const diffMonths = Math.floor(diffDays / 30);
    return `${diffMonths}个月前发布`;
  };

  const tradeTypeLabels: Record<TradeType, { label: string; icon: React.ElementType }> = {
    'meetup': { label: '同城面交', icon: Handshake },
    'shipping': { label: '快递寄送', icon: Truck },
    'both': { label: '面交/快递', icon: Truck },
  };

  return (
    <div className="card p-5">
      <h1 className="text-xl font-bold text-gray-800 mb-3 leading-relaxed">{title}</h1>

      <div className="flex items-baseline gap-3 mb-4">
        <span className="text-3xl font-bold text-primary-500">¥{price}</span>
        {originalPrice && (
          <span className="text-sm text-gray-400 line-through">原价 ¥{originalPrice}</span>
        )}
        {originalPrice && (
          <span className="badge bg-red-100 text-red-600">
            省 ¥{(originalPrice - price).toFixed(0)}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <span className="badge-secondary">
          <Shield className="w-3 h-3 mr-1" />
          {conditionLabels[condition]}
        </span>
        <span className="badge-primary">
          {(() => {
            const { label, icon: Icon } = tradeTypeLabels[tradeType];
            return (
              <>
                <Icon className="w-3 h-3 mr-1" />
                {label}
              </>
            );
          })()}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-4 border-t border-warm-100">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <MapPin className="w-4 h-4 text-gray-400" />
          <span className="truncate">{location}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Clock className="w-4 h-4 text-gray-400" />
          <span>{formatTimeAgo(createdAt)}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
          <span>{viewCount} 次浏览</span>
        </div>
      </div>
    </div>
  );
}
