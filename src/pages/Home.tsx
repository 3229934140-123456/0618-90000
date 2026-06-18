import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapPin, SlidersHorizontal, ArrowUpDown, Sparkles } from 'lucide-react';
import { api } from '../utils/api';
import type { Item, Category, PaginationResult } from '../../shared/types';
import ItemCard from '../components/ItemCard';
import CategoryNav from '../components/CategoryNav';

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const keyword = searchParams.get('keyword') || '';
  const categoryId = searchParams.get('category') ? parseInt(searchParams.get('category')!) : undefined;
  const distance = searchParams.get('distance') ? parseInt(searchParams.get('distance')!) : undefined;
  const sortBy = (searchParams.get('sort') as 'latest' | 'price-asc' | 'price-desc' | 'distance') || 'latest';

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchItems();
  }, [keyword, categoryId, distance, sortBy, page]);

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
        pageSize: 20,
        sortBy,
      };
      if (keyword) params.keyword = keyword;
      if (categoryId) params.categoryId = categoryId;
      if (distance) params.distance = distance;

      const data = await api.get<PaginationResult<Item>>('/items', params);
      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      console.error('Failed to fetch items:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCategorySelect = (catId: number | undefined) => {
    const params = new URLSearchParams(searchParams);
    if (catId) {
      params.set('category', String(catId));
    } else {
      params.delete('category');
    }
    params.set('page', '1');
    setSearchParams(params);
    setPage(1);
  };

  const handleSortChange = (sort: 'latest' | 'price-asc' | 'price-desc' | 'distance') => {
    const params = new URLSearchParams(searchParams);
    params.set('sort', sort);
    setSearchParams(params);
  };

  const handleDistanceChange = (dist: number | undefined) => {
    const params = new URLSearchParams(searchParams);
    if (dist) {
      params.set('distance', String(dist));
    } else {
      params.delete('distance');
    }
    params.set('page', '1');
    setSearchParams(params);
    setPage(1);
  };

  const distanceOptions = [
    { label: '全城', value: undefined },
    { label: '1km内', value: 1 },
    { label: '3km内', value: 3 },
    { label: '5km内', value: 5 },
  ];

  const sortOptions = [
    { label: '最新发布', value: 'latest' },
    { label: '价格最低', value: 'price-asc' },
    { label: '价格最高', value: 'price-desc' },
    { label: '距离最近', value: 'distance' },
  ];

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <div className="bg-gradient-to-br from-primary-500 via-primary-400 to-orange-300 text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-6 h-6" />
            <h1 className="text-2xl font-bold">发现同城好物</h1>
          </div>
          <p className="text-white/80 text-sm mb-6">
            邻居闲置转让，面交放心，省钱又环保
          </p>

          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            {distanceOptions.map((opt) => (
              <button
                key={opt.label}
                onClick={() => handleDistanceChange(opt.value)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  distance === opt.value
                    ? 'bg-white text-primary-500'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4">
        <div className="bg-white -mt-4 rounded-t-3xl pt-4 relative z-10">
          <CategoryNav
            categories={categories}
            activeCategoryId={categoryId}
            onSelect={handleCategorySelect}
          />
        </div>

        <div className="bg-white">
          <div className="flex items-center justify-between py-3 border-b border-warm-100">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">
                共 <span className="text-primary-500 font-medium">{total}</span> 件商品
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative group">
                <button className="flex items-center gap-1 text-sm text-gray-600 hover:text-primary-500 px-3 py-1.5 rounded-lg hover:bg-warm-50 transition-colors">
                  <ArrowUpDown className="w-4 h-4" />
                  排序
                </button>
                <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-xl shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20">
                  {sortOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => handleSortChange(opt.value as typeof sortBy)}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-warm-50 ${
                        sortBy === opt.value ? 'text-primary-500 font-medium' : 'text-gray-600'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <button className="flex items-center gap-1 text-sm text-gray-600 hover:text-primary-500 px-3 py-1.5 rounded-lg hover:bg-warm-50 transition-colors">
                <SlidersHorizontal className="w-4 h-4" />
                筛选
              </button>
            </div>
          </div>
        </div>

        <div className="bg-warm-50 py-6">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="card">
                  <div className="aspect-square img-placeholder" />
                  <div className="p-3 space-y-2">
                    <div className="h-4 bg-warm-100 rounded w-3/4" />
                    <div className="h-5 bg-warm-100 rounded w-1/2" />
                    <div className="h-3 bg-warm-100 rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className="animate-slide-up"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <ItemCard item={item} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">📦</div>
              <p className="text-gray-500 mb-2">暂无相关商品</p>
              <p className="text-sm text-gray-400">换个关键词或分类试试吧~</p>
            </div>
          )}

          {items.length > 0 && items.length < total && (
            <div className="text-center mt-8">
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
