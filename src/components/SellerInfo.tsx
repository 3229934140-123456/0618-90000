import { Link } from 'react-router-dom';
import { Star, MapPin, Store } from 'lucide-react';
import type { User } from '../../shared/types';

interface SellerInfoProps {
  seller: User;
  itemCount?: number;
  avgRating?: number;
}

export default function SellerInfo({ seller, itemCount, avgRating }: SellerInfoProps) {
  const creditLevel = (() => {
    if (seller.creditScore >= 90) return { text: '信用极好', color: 'text-green-500', bg: 'bg-green-100' };
    if (seller.creditScore >= 75) return { text: '信用良好', color: 'text-primary-500', bg: 'bg-primary-100' };
    if (seller.creditScore >= 60) return { text: '信用一般', color: 'text-yellow-500', bg: 'bg-yellow-100' };
    return { text: '信用较低', color: 'text-red-500', bg: 'bg-red-100' };
  })();

  return (
    <div className="card p-5">
      <div className="flex items-center gap-4 mb-4">
        <img
          src={seller.avatar}
          alt={seller.nickname}
          className="w-14 h-14 rounded-full object-cover ring-2 ring-primary-100"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-gray-800 truncate">{seller.nickname}</h3>
            <span className={`badge ${creditLevel.bg} ${creditLevel.color} flex-shrink-0`}>
              {creditLevel.text}
            </span>
          </div>
          <p className="text-sm text-gray-500 truncate">{seller.bio || '这个人很懒，什么都没写~'}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="text-center py-2 bg-warm-50 rounded-xl">
          <div className="text-lg font-bold text-gray-800">{seller.creditScore}</div>
          <div className="text-xs text-gray-500">信用分</div>
        </div>
        <div className="text-center py-2 bg-warm-50 rounded-xl">
          <div className="text-lg font-bold text-gray-800">{seller.tradeCount}</div>
          <div className="text-xs text-gray-500">成交数</div>
        </div>
        <div className="text-center py-2 bg-warm-50 rounded-xl">
          <div className="text-lg font-bold text-gray-800 flex items-center justify-center gap-0.5">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            {avgRating || (seller.creditScore / 20).toFixed(1)}
          </div>
          <div className="text-xs text-gray-500">评分</div>
        </div>
      </div>

      {seller.location && (
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <MapPin className="w-4 h-4" />
          <span>{seller.location}</span>
        </div>
      )}

      <div className="flex gap-2">
        <Link
          to={`/shop/${seller.id}`}
          className="flex-1 btn-outline text-sm py-2 flex items-center justify-center gap-1.5"
        >
          <Store className="w-4 h-4" />
          进入小铺
          {itemCount !== undefined && <span>({itemCount}件)</span>}
        </Link>
      </div>
    </div>
  );
}
