import { Link } from 'react-router-dom';
import { MapPin, Eye, Star, ShieldAlert } from 'lucide-react';
import type { Item } from '../../shared/types';

interface ItemCardProps {
  item: Item;
  showSeller?: boolean;
}

export default function ItemCard({ item, showSeller = false }: ItemCardProps) {
  const isLowCredit = item.seller.creditScore < 60;

  const formatPrice = (price: number) => {
    if (price >= 10000) {
      return (price / 10000).toFixed(1) + '万';
    }
    return price.toFixed(0);
  };

  const formatDistance = (distance?: number) => {
    if (distance === undefined) return null;
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`;
    }
    return `${distance.toFixed(1)}km`;
  };

  return (
    <Link
      to={`/item/${item.id}`}
      className="card group cursor-pointer block"
    >
      <div className="relative aspect-square overflow-hidden">
        <img
          src={item.images[0]}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {item.originalPrice && (
          <div className="absolute top-2 left-2 badge bg-red-500 text-white">
            省 ¥{(item.originalPrice - item.price).toFixed(0)}
          </div>
        )}
        {isLowCredit && (
          <div className="absolute top-2 right-2 badge bg-yellow-500 text-white">
            <ShieldAlert className="w-3 h-3 mr-1" />
            信用较低
          </div>
        )}
      </div>

      <div className="p-3">
        <h3 className="text-sm font-medium text-gray-800 line-clamp-2 mb-2 min-h-[2.5rem]">
          {item.title}
        </h3>

        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-lg font-bold text-primary-500">
            ¥{formatPrice(item.price)}
          </span>
          {item.originalPrice && (
            <span className="text-xs text-gray-400 line-through">
              ¥{item.originalPrice}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            <span className="truncate max-w-[80px]">
              {item.distance !== undefined ? formatDistance(item.distance) : item.location}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Eye className="w-3 h-3" />
            <span>{item.viewCount}</span>
          </div>
        </div>

        {showSeller && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-warm-100">
            <img
              src={item.seller.avatar}
              alt={item.seller.nickname}
              className="w-6 h-6 rounded-full"
            />
            <span className="text-xs text-gray-600 flex-1 truncate">
              {item.seller.nickname}
            </span>
            <div className="flex items-center gap-0.5 text-yellow-500">
              <Star className="w-3 h-3 fill-current" />
              <span className="text-xs">{(item.seller.creditScore / 20).toFixed(1)}</span>
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}
