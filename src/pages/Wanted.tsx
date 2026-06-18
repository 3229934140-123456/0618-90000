import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  MapPin,
  DollarSign,
  Clock,
  Tag,
  X,
  Send,
} from 'lucide-react';
import { api } from '../utils/api';
import { useAuthStore } from '../store/authStore';
import type { Wanted, Category, PaginationResult } from '../../shared/types';

export default function Wanted() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [wantedList, setWantedList] = useState<Wanted[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<number | undefined>();
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishForm, setPublishForm] = useState({
    title: '',
    description: '',
    categoryId: 0,
    budget: '',
    location: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories();
    fetchWanted();
  }, []);

  useEffect(() => {
    fetchWanted();
  }, [activeCategory, keyword, page]);

  const fetchCategories = async () => {
    try {
      const data = await api.get<Category[]>('/categories');
      setCategories(data);
      if (data.length > 0) {
        setPublishForm((prev) => ({ ...prev, categoryId: data[0].id }));
      }
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const fetchWanted = async () => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = {
        page,
        pageSize: 20,
      };
      if (activeCategory) params.categoryId = activeCategory;
      if (keyword) params.keyword = keyword;

      const data = await api.get<PaginationResult<Wanted>>('/wanted', params);
      setWantedList(data.items);
      setTotal(data.total);
    } catch (err) {
      console.error('Failed to fetch wanted:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!publishForm.title.trim()) {
      alert('请填写求购标题');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/wanted', {
        ...publishForm,
        budget: publishForm.budget ? parseFloat(publishForm.budget) : 0,
        categoryId: publishForm.categoryId,
      });
      setShowPublishModal(false);
      setPublishForm({
        title: '',
        description: '',
        categoryId: categories[0]?.id || 0,
        budget: '',
        location: '',
      });
      fetchWanted();
      alert('发布成功！');
    } catch (err: unknown) {
      const error = err as { message?: string };
      alert(error.message || '发布失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHours < 1) return '刚刚';
    if (diffHours < 24) return `${diffHours}小时前`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) return `${diffDays}天前`;
    const diffMonths = Math.floor(diffDays / 30);
    return `${diffMonths}个月前`;
  };

  return (
    <div className="min-h-screen bg-warm-50 pb-20 md:pb-8">
      <div className="bg-gradient-to-br from-secondary-400 via-teal-400 to-emerald-300 text-white">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-2">
            <Search className="w-6 h-6" />
            <h1 className="text-2xl font-bold">求购广场</h1>
          </div>
          <p className="text-white/80 text-sm mb-4">
            发布需求，让卖家主动来找你
          </p>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索求购需求..."
              className="w-full pl-12 pr-4 py-3 bg-white rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setActiveCategory(undefined)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                activeCategory === undefined
                  ? 'bg-secondary-500 text-white'
                  : 'bg-white text-gray-600 hover:bg-warm-100'
              }`}
            >
              全部
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  activeCategory === cat.id
                    ? 'bg-secondary-500 text-white'
                    : 'bg-white text-gray-600 hover:bg-warm-100'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              if (!isAuthenticated) {
                navigate('/login');
              } else {
                setShowPublishModal(true);
              }
            }}
            className="flex items-center gap-1 btn-secondary text-sm py-2 px-4 flex-shrink-0"
          >
            <Plus className="w-4 h-4" />
            发布求购
          </button>
        </div>

        <div className="space-y-3">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="card p-4">
                <div className="h-5 bg-warm-100 rounded w-3/4 mb-3" />
                <div className="h-4 bg-warm-100 rounded w-full mb-2" />
                <div className="h-4 bg-warm-100 rounded w-2/3 mb-3" />
                <div className="flex gap-4">
                  <div className="h-6 bg-warm-100 rounded w-16" />
                  <div className="h-6 bg-warm-100 rounded w-20" />
                </div>
              </div>
            ))
          ) : wantedList.length > 0 ? (
            wantedList.map((wanted) => (
              <div key={wanted.id} className="card p-4 hover:shadow-soft-lg transition-shadow">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-bold text-gray-800 text-lg">{wanted.title}</h3>
                  <span className="badge-secondary">
                    <Tag className="w-3 h-3 mr-1" />
                    {wanted.categoryName}
                  </span>
                </div>

                {wanted.description && (
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                    {wanted.description}
                  </p>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4 text-primary-500" />
                      <span className="text-primary-500 font-medium">
                        ¥{wanted.budget ? wanted.budget.toFixed(0) : '面议'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{wanted.location || '同城'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <img
                      src={wanted.user.avatar}
                      alt={wanted.user.nickname}
                      className="w-6 h-6 rounded-full"
                    />
                    <span className="text-xs text-gray-500">
                      {wanted.user.nickname}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-warm-100">
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Clock className="w-3 h-3" />
                    <span>{formatTimeAgo(wanted.createdAt)}</span>
                  </div>
                  <button className="text-sm text-secondary-500 hover:underline flex items-center gap-1">
                    <Send className="w-3 h-3" />
                    联系TA
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl">
              <Search className="w-16 h-16 text-warm-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-2">暂无相关求购信息</p>
              <p className="text-sm text-gray-400">快来发布第一条求购需求吧~</p>
            </div>
          )}

          {wantedList.length > 0 && wantedList.length < total && (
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

      {showPublishModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center">
          <div className="bg-white w-full md:max-w-lg rounded-t-3xl md:rounded-3xl p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-800">发布求购</h3>
              <button
                onClick={() => setShowPublishModal(false)}
                className="p-1 rounded-full hover:bg-warm-100"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1.5">
                  求购标题 *
                </label>
                <input
                  type="text"
                  value={publishForm.title}
                  onChange={(e) =>
                    setPublishForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="例如：求购一台二手iPad"
                  maxLength={50}
                  className="input-base"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1.5">
                  分类
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() =>
                        setPublishForm((prev) => ({ ...prev, categoryId: cat.id }))
                      }
                      className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                        publishForm.categoryId === cat.id
                          ? 'bg-secondary-500 text-white'
                          : 'bg-warm-100 text-gray-600 hover:bg-warm-200'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1.5">
                  预算（元）
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    ¥
                  </span>
                  <input
                    type="number"
                    value={publishForm.budget}
                    onChange={(e) =>
                      setPublishForm((prev) => ({ ...prev, budget: e.target.value }))
                    }
                    placeholder="输入预算，可不填"
                    className="input-base pl-8"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1.5">
                  所在地区
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={publishForm.location}
                    onChange={(e) =>
                      setPublishForm((prev) => ({ ...prev, location: e.target.value }))
                    }
                    placeholder="例如：北京市朝阳区"
                    className="input-base pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1.5">
                  详细描述
                </label>
                <textarea
                  value={publishForm.description}
                  onChange={(e) =>
                    setPublishForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="描述你的需求，比如物品成色、品牌偏好等"
                  rows={4}
                  maxLength={500}
                  className="input-base resize-none"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowPublishModal(false)}
                className="flex-1 btn-outline py-3"
              >
                取消
              </button>
              <button
                onClick={handlePublish}
                disabled={submitting}
                className="flex-1 btn-secondary py-3 disabled:opacity-50"
              >
                {submitting ? '发布中...' : '立即发布'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
