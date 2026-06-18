import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Store, Star, MapPin, Package } from 'lucide-react';
import { api } from '../utils/api';
import type { User, Item, Category, PaginationResult } from '../../shared/types';
import ItemCard from '../components/ItemCard';
import CategoryNav from '../components/CategoryNav';

interface ShopInfo extends User {
  itemCount: number;
  avgRating: number;
  reviewCount: number;
}

export default function Shop() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [shop, setShop] = useState<ShopInfo | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<number | undefined>();
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchShopInfo();
    fetchCategories();
  }, [id]);

  useEffect(() => {
    fetchItems();
  }, [id, activeCategory, page]);

  const fetchShopInfo = async () => {
    try {
      const data = await api.get<ShopInfo>(`/users/${id}`);
      setShop(data);
    } catch (err) {
      console.error('Failed to fetch shop:', err);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await api.get<Category[]>('/categories');
      setCategories(data);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const fetchItems = async () => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = {
        page,
        pageSize: 12,
      };
      if (activeCategory) params.categoryId = activeCategory;

      const data = await api.get<PaginationResult<Item>>(`/users/${id}/items`, params);
      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      console.error('Failed to fetch items:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!shop && !loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">店铺不存在</p>
          <button onClick={() => navigate('/')} className="btn-primary">
            返回首页
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-50 pb-20 md:pb-8">
      <div className="relative h-48 gradient-primary overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute top-4 left-4 z-10">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-warm-50 to-transparent" />
      </div>

      <div className="container mx-auto px-4 -mt-16 relative z-10">
        {shop && (
          <div className="card p-6 mb-4">
            <div className="flex items-start gap-4 -mt-12">
              <img
                src={shop.avatar}
                alt={shop.nickname}
                className="w-20 h-20 rounded-2xl object-cover ring-4 ring-white shadow-lg"
              />
              <div className="flex-1 pt-2">
                <h1 className="text-xl font-bold text-gray-800 mb-1">{shop.nickname}</h1>
                <p className="text-sm text-gray-500 line-clamp-2 mb-2">{shop.bio}</p>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1 text-yellow-500">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="font-medium">{shop.avgRating || (shop.creditScore / 20).toFixed(1)}</span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-500">
                    <Package className="w-4 h-4" />
                    <span>{shop.itemCount || shop.tradeCount}件在售</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-warm-100">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary-500">{shop.creditScore}</div>
                <div className="text-xs text-gray-500 mt-1">信用分</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-800">{shop.tradeCount}</div>
                <div className="text-xs text-gray-500 mt-1">成交数</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-secondary-500">{shop.reviewCount || 0}</div>
                <div className="text-xs text-gray-500 mt-1">评价数</div>
              </div>
            </div>

            {shop.location && (
              <div className="flex items-center gap-2 mt-4 text-sm text-gray-500">
                <MapPin className="w-4 h-4" />
                <span>{shop.location}</span>
              </div>
            )}
          </div>
        )}

        <div className="card p-4 mb-4">
          <CategoryNav
            categories={categories}
            activeCategoryId={activeCategory}
            onSelect={setActiveCategory}
          />
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800 flex items-center gap-2">
              <Store className="w-5 h-5 text-primary-500" />
              全部宝贝
              <span className="text-sm font-normal text-gray-500">({total})</span>
            </h2>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="card">
                  <div className="aspect-square img-placeholder" />
                  <div className="p-3 space-y-2">
                    <div className="h-4 bg-warm-100 rounded w-3/4" />
                    <div className="h-5 bg-warm-100 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl">
              <Store className="w-16 h-16 text-warm-300 mx-auto mb-4" />
              <p className="text-gray-500">暂无在售商品</p>
            </div>
          )}

          {items.length > 0 && items.length < total && (
            <div className="text-center mt-6">
              <button
                onClick={() => setPage((p) => p + 1)}
                className="btn-outline"
                disabled={loading}
              >
                加载更多
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
