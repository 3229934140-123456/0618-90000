import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Plus, MessageCircle, User } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function BottomNav() {
  const location = useLocation();
  const { isAuthenticated, unreadCount } = useAuthStore();

  const navItems = [
    { path: '/', icon: Home, label: '首页' },
    { path: '/wanted', icon: Search, label: '求购' },
    { path: '/publish', icon: Plus, label: '发布', isPrimary: true },
    { path: '/messages', icon: MessageCircle, label: '消息', badge: unreadCount },
    { path: '/profile', icon: User, label: '我的' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-warm-100 md:hidden z-40">
      <div className="flex items-end justify-around h-16 pb-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);

          if (item.isPrimary) {
            return (
              <Link
                key={item.path}
                to={isAuthenticated ? item.path : '/login'}
                className="flex flex-col items-center -mt-4"
              >
                <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center text-white shadow-warm-lg">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-[10px] text-gray-500 mt-0.5">{item.label}</span>
              </Link>
            );
          }

          return (
            <Link
              key={item.path}
              to={item.path === '/profile' && !isAuthenticated ? '/login' : item.path}
              className={`flex flex-col items-center gap-0.5 pt-2 pb-1 px-3 relative ${
                active ? 'text-primary-500' : 'text-gray-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px]">{item.label}</span>
              {item.badge && item.badge > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center">
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
      <div className="h-safe-area-inset-bottom" />
    </nav>
  );
}
