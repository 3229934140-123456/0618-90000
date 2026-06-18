import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Heart,
  ShoppingBag,
  Package,
  Store,
  Settings,
  ChevronRight,
  Star,
  ShieldCheck,
  Award,
  TrendingUp,
  Clock,
  LogOut,
  Edit3,
  X,
  Camera,
} from 'lucide-react';
import { api } from '../utils/api';
import { useAuthStore } from '../store/authStore';
import type { User as UserType, Item, Review } from '../../shared/types';

interface UserProfile extends UserType {
  itemCount: number;
  avgRating: number;
  reviewCount: number;
  reviews: Review[];
}

export default function Profile() {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout, setUser } = useAuthStore();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [favorites, setFavorites] = useState<Item[]>([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    nickname: '',
    bio: '',
    phone: '',
    location: '',
  });
  const [activeTab, setActiveTab] = useState<'info' | 'favorites'>('info');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user) {
      fetchProfile();
      fetchFavorites();
      setEditForm({
        nickname: user.nickname,
        bio: user.bio,
        phone: user.phone || '',
        location: user.location,
      });
    }
  }, [isAuthenticated, user]);

  const fetchProfile = async () => {
    if (!user) return;
    try {
      const data = await api.get<UserProfile>(`/users/${user.id}`);
      setProfile(data);
    } catch (err) {
      console.error('Failed to fetch profile:', err);
    }
  };

  const fetchFavorites = async () => {
    try {
      const data = await api.get<{ items: Item[] }>('/items/favorites/list', {
        pageSize: 6,
      });
      setFavorites(data.items);
    } catch (err) {
      console.error('Failed to fetch favorites:', err);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const updatedUser = await api.put<UserType>('/users/profile', editForm);
      setUser(updatedUser);
      setShowEditModal(false);
      fetchProfile();
    } catch (err: unknown) {
      const error = err as { message?: string };
      alert(error.message || '保存失败');
    }
  };

  const handleLogout = () => {
    if (confirm('确定要退出登录吗？')) {
      logout();
      navigate('/');
    }
  };

  const creditLevel = (() => {
    const score = user?.creditScore || 0;
    if (score >= 90) return { level: '极好', color: 'text-green-500', bg: 'from-green-400 to-emerald-500' };
    if (score >= 75) return { level: '良好', color: 'text-primary-500', bg: 'from-primary-400 to-orange-500' };
    if (score >= 60) return { level: '一般', color: 'text-yellow-500', bg: 'from-yellow-400 to-amber-500' };
    return { level: '较低', color: 'text-red-500', bg: 'from-red-400 to-rose-500' };
  })();

  const isLowCredit = (user?.creditScore || 0) < 60;

  if (!user) return null;

  return (
    <div className="min-h-screen bg-warm-50 pb-20 md:pb-8">
      <div className={`relative h-48 bg-gradient-to-br ${creditLevel.bg} text-white overflow-hidden`}>
        <div className="absolute inset-0 bg-black/5" />
        <div className="container mx-auto px-4 h-full">
          <div className="flex items-center justify-between pt-4">
            <h1 className="text-lg font-bold">个人中心</h1>
            <button
              onClick={() => setShowEditModal(true)}
              className="flex items-center gap-1 px-3 py-1.5 bg-white/20 rounded-full text-sm hover:bg-white/30 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              编辑
            </button>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-warm-50 to-transparent" />
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-12 relative z-10">
        <div className="card p-5 mb-4">
          <div className="flex items-start gap-4">
            <div className="relative">
              <img
                src={user.avatar}
                alt={user.nickname}
                className="w-20 h-20 rounded-2xl object-cover ring-4 ring-white shadow-lg"
              />
              <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-sm">
                <Camera className="w-4 h-4 text-gray-500" />
              </div>
            </div>
            <div className="flex-1 pt-1">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-xl font-bold text-gray-800">{user.nickname}</h2>
                <span className={`badge bg-white/80 ${creditLevel.color} border`}>
                  <Award className="w-3 h-3 mr-1" />
                  信用{creditLevel.level}
                </span>
              </div>
              <p className="text-sm text-gray-500 line-clamp-1 mb-2">
                {user.bio || '这个人很懒，什么都没写~'}
              </p>
              {user.location && (
                <p className="text-xs text-gray-400">📍 {user.location}</p>
              )}
            </div>
          </div>

          {isLowCredit && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-xl flex items-start gap-2">
              <ShieldCheck className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-700">信用分偏低提示</p>
                <p className="text-xs text-yellow-600 mt-0.5">
                  信用分过低可能影响交易，建议多完成交易提升信用
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-4 gap-2 mt-5 pt-5 border-t border-warm-100">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-800">{user.creditScore}</div>
              <div className="text-xs text-gray-500 mt-1">信用分</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-800">{user.tradeCount}</div>
              <div className="text-xs text-gray-500 mt-1">成交数</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-800 flex items-center justify-center gap-0.5">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                {profile?.avgRating || (user.creditScore / 20).toFixed(1)}
              </div>
              <div className="text-xs text-gray-500 mt-1">评分</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-800">{profile?.itemCount || 0}</div>
              <div className="text-xs text-gray-500 mt-1">在售</div>
            </div>
          </div>
        </div>

        <div className="card mb-4">
          <div className="flex border-b border-warm-100">
            <button
              onClick={() => setActiveTab('info')}
              className={`flex-1 py-3 text-sm font-medium relative ${
                activeTab === 'info' ? 'text-primary-500' : 'text-gray-500'
              }`}
            >
              我的数据
              {activeTab === 'info' && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-0.5 bg-primary-500 rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`flex-1 py-3 text-sm font-medium relative ${
                activeTab === 'favorites' ? 'text-primary-500' : 'text-gray-500'
              }`}
            >
              我的收藏
              {activeTab === 'favorites' && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-0.5 bg-primary-500 rounded-full" />
              )}
            </button>
          </div>

          <div className="p-4">
            {activeTab === 'info' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-warm-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-primary-100 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-primary-500" />
                    </div>
                    <span className="text-gray-700">信用评级</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-warm-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${creditLevel.bg}`}
                        style={{ width: `${(user.creditScore / 100) * 100}%` }}
                      />
                    </div>
                    <span className={`text-sm font-medium ${creditLevel.color}`}>
                      {creditLevel.level}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-warm-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-secondary-100 flex items-center justify-center">
                      <Clock className="w-5 h-5 text-secondary-500" />
                    </div>
                    <span className="text-gray-700">加入时间</span>
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {profile?.reviews && profile.reviews.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-medium text-gray-800 mb-3">最新评价</h4>
                    <div className="space-y-3">
                      {profile.reviews.slice(0, 3).map((review) => (
                        <div key={review.id} className="p-3 bg-warm-50 rounded-xl">
                          <div className="flex items-center gap-2 mb-2">
                            <img
                              src={review.fromUser.avatar}
                              alt=""
                              className="w-6 h-6 rounded-full"
                            />
                            <span className="text-sm font-medium text-gray-700">
                              {review.fromUser.nickname}
                            </span>
                            <div className="flex items-center ml-auto">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3 h-3 ${
                                    i < review.rating
                                      ? 'text-yellow-400 fill-yellow-400'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-sm text-gray-600">{review.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'favorites' && (
              <div>
                {favorites.length > 0 ? (
                  <div className="grid grid-cols-3 gap-3">
                    {favorites.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => navigate(`/item/${item.id}`)}
                        className="rounded-xl overflow-hidden cursor-pointer group"
                      >
                        <div className="aspect-square relative">
                          <img
                            src={item.images[0]}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute bottom-1 left-1 right-1">
                            <p className="text-primary-500 font-bold text-sm bg-white/90 rounded px-1">
                              ¥{item.price.toFixed(0)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Heart className="w-10 h-10 text-warm-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">暂无收藏</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="card overflow-hidden">
          <button
            onClick={() => navigate('/orders')}
            className="w-full flex items-center justify-between p-4 hover:bg-warm-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Package className="w-5 h-5 text-primary-500" />
              <span className="text-gray-700">我的订单</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300" />
          </button>
          <hr className="border-warm-100 mx-4" />
          <button
            onClick={() => navigate(`/shop/${user.id}`)}
            className="w-full flex items-center justify-between p-4 hover:bg-warm-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Store className="w-5 h-5 text-secondary-500" />
              <span className="text-gray-700">我的小铺</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300" />
          </button>
          <hr className="border-warm-100 mx-4" />
          <button
            onClick={() => navigate('/publish')}
            className="w-full flex items-center justify-between p-4 hover:bg-warm-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-5 h-5 text-green-500" />
              <span className="text-gray-700">发布闲置</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300" />
          </button>
          <hr className="border-warm-100 mx-4" />
          <button className="w-full flex items-center justify-between p-4 hover:bg-warm-50 transition-colors">
            <div className="flex items-center gap-3">
              <Settings className="w-5 h-5 text-gray-500" />
              <span className="text-gray-700">设置</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300" />
          </button>
        </div>

        <button
          onClick={handleLogout}
          className="w-full mt-4 py-3 bg-white text-red-500 rounded-2xl font-medium hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-5 h-5 inline mr-2" />
          退出登录
        </button>
      </div>

      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center">
          <div className="bg-white w-full md:max-w-md rounded-t-3xl md:rounded-3xl p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-800">编辑资料</h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-1 rounded-full hover:bg-warm-100"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1.5">昵称</label>
                <input
                  type="text"
                  value={editForm.nickname}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, nickname: e.target.value }))
                  }
                  className="input-base"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1.5">个人简介</label>
                <textarea
                  value={editForm.bio}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, bio: e.target.value }))
                  }
                  rows={3}
                  maxLength={100}
                  className="input-base resize-none"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1.5">手机号</label>
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  className="input-base"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1.5">所在地区</label>
                <input
                  type="text"
                  value={editForm.location}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, location: e.target.value }))
                  }
                  placeholder="例如：北京市朝阳区"
                  className="input-base"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowEditModal(false)}
                className="flex-1 btn-outline py-3"
              >
                取消
              </button>
              <button onClick={handleSaveProfile} className="flex-1 btn-primary py-3">
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
