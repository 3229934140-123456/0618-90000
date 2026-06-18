import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ChevronLeft, Eye, EyeOff, User, Lock } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function Login() {
  const navigate = useNavigate();
  const { login, register, isLoading } = useAuthStore();

  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('请输入用户名');
      return;
    }
    if (!password) {
      setError('请输入密码');
      return;
    }
    if (!isLogin && !nickname.trim()) {
      setError('请输入昵称');
      return;
    }

    try {
      if (isLogin) {
        await login(username.trim(), password);
      } else {
        await register(username.trim(), password, nickname.trim());
      }
      navigate('/');
    } catch (err: unknown) {
      const error = err as { message?: string };
      setError(error.message || '操作失败，请重试');
    }
  };

  const fillTestAccount = () => {
    setUsername('test');
    setPassword('123456');
  };

  return (
    <div className="min-h-screen bg-warm-50 flex flex-col">
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-warm-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center h-14">
            <button
              onClick={() => navigate(-1)}
              className="p-2 -ml-2 rounded-full hover:bg-warm-100 transition-colors"
            >
              <ChevronLeft className="w-6 h-6 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-20 h-20 rounded-3xl gradient-primary flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4 shadow-warm-lg">
              闲
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              欢迎来到<span className="text-gradient">邻市闲</span>
            </h1>
            <p className="text-gray-500 text-sm">
              {isLogin ? '登录账号，发现更多同城好物' : '注册账号，开启闲置转让之旅'}
            </p>
          </div>

          <div className="card p-6">
            <div className="flex mb-6 bg-warm-50 rounded-full p-1">
              <button
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-2.5 rounded-full text-sm font-medium transition-all ${
                  isLogin ? 'bg-white text-primary-500 shadow-sm' : 'text-gray-500'
                }`}
              >
                登录
              </button>
              <button
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-2.5 rounded-full text-sm font-medium transition-all ${
                  !isLogin ? 'bg-white text-primary-500 shadow-sm' : 'text-gray-500'
                }`}
              >
                注册
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="block text-sm text-gray-600 mb-1.5">昵称</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="请输入昵称"
                      className="input-base pl-10"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm text-gray-600 mb-1.5">用户名</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="请输入用户名"
                    className="input-base pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1.5">密码</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="请输入密码"
                    className="input-base pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 text-red-500 text-sm rounded-xl">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full btn-primary py-3 disabled:opacity-50"
              >
                {isLoading ? '处理中...' : isLogin ? '登录' : '注册'}
              </button>
            </form>

            {isLogin && (
              <div className="mt-4 text-center">
                <button
                  onClick={fillTestAccount}
                  className="text-sm text-primary-500 hover:underline"
                >
                  试用测试账号（test / 123456）
                </button>
              </div>
            )}
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">
            登录即表示同意
            <Link to="#" className="text-primary-500">
              《用户协议》
            </Link>
            和
            <Link to="#" className="text-primary-500">
              《隐私政策》
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
