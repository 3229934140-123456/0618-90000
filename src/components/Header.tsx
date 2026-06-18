import { Link, useNavigate } from 'react-router-dom';
import { Search, Plus, MessageCircle, User, Menu, X, Heart } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '../store/authStore';

export default function Header() {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchKeyword.trim()) {
      navigate(`/?keyword=${encodeURIComponent(searchKeyword.trim())}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl gradient-primary flex items-center justify-center text-white font-bold text-lg">
              闲
            </div>
            <span className="text-xl font-bold text-gradient hidden sm:block">邻市闲</span>
          </Link>

          <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-4 hidden md:block">
            <div className="relative">
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="搜索二手好物..."
                className="w-full pl-10 pr-4 py-2.5 bg-warm-50 border border-warm-200 rounded-full text-sm focus:outline-none focus:border-primary-400 focus:bg-white transition-all"
              />
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-400" />
            </div>
          </form>

          <div className="flex items-center gap-2">
            <Link
              to="/publish"
              className="hidden sm:flex items-center gap-1.5 btn-primary text-sm py-2 px-4"
            >
              <Plus className="w-4 h-4" />
              发布闲置
            </Link>

            <Link
              to="/messages"
              className="relative p-2 rounded-full hover:bg-warm-100 transition-colors"
            >
              <MessageCircle className="w-5 h-5 text-gray-600" />
              {useAuthStore.getState().unreadCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-primary-500 text-white text-xs rounded-full flex items-center justify-center">
                  {useAuthStore.getState().unreadCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="flex items-center gap-2 p-1 rounded-full hover:bg-warm-100 transition-colors"
                >
                  <img
                    src={user?.avatar}
                    alt={user?.nickname}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <Menu className="w-5 h-5 text-gray-600 sm:hidden" />
                </button>

                {mobileMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-lg py-2 animate-scale-in">
                    <Link
                      to="/profile"
                      className="flex items-center gap-2 px-4 py-2.5 hover:bg-warm-50 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <User className="w-4 h-4" />
                      个人中心
                    </Link>
                    <Link
                      to="/orders"
                      className="flex items-center gap-2 px-4 py-2.5 hover:bg-warm-50 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Heart className="w-4 h-4" />
                      我的交易
                    </Link>
                    <hr className="my-2 border-warm-100" />
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 text-red-500 hover:bg-red-50 transition-colors"
                    >
                      退出登录
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 btn-outline text-sm py-2 px-4"
              >
                <User className="w-4 h-4" />
                登录
              </Link>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-full hover:bg-warm-100 transition-colors lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 text-gray-600" />
              ) : (
                <Menu className="w-5 h-5 text-gray-600" />
              )}
            </button>
          </div>
        </div>

        <form onSubmit={handleSearch} className="pb-3 md:hidden">
          <div className="relative">
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="搜索二手好物..."
              className="w-full pl-10 pr-4 py-2.5 bg-warm-50 border border-warm-200 rounded-full text-sm focus:outline-none focus:border-primary-400 focus:bg-white transition-all"
            />
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-400" />
          </div>
        </form>
      </div>
    </header>
  );
}
