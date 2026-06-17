import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { ChefHat, User, Lock, UtensilsCrossed } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAppStore } from '../stores/useAppStore';
import type { UserRole } from '../../shared/types';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, loading, error, clearError } = useAppStore();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('manager');

  const from = (location.state as { from?: string })?.from || '/dishes';

  useEffect(() => {
    clearError();
  }, [role]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(username, password, role);
    if (success) {
      navigate(from, { replace: true });
    }
  };

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const roles: { value: UserRole; label: string; description: string }[] = [
    { value: 'manager', label: '店长/经理', description: '完整管理权限' },
    { value: 'chef', label: '后厨人员', description: '沽清操作权限' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-500 via-primary-600 to-warm-900 p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-72 h-72 bg-primary-400/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-warm-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-amber-400/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-3xl mb-4">
            <ChefHat className="text-white" size={40} />
          </div>
          <h1 className="font-display text-4xl font-bold text-white mb-2">味享餐饮</h1>
          <p className="text-white/80">菜品上下架与沽清管理系统</p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8 backdrop-blur">
          <h2 className="text-2xl font-semibold text-warm-900 mb-6 text-center font-display">
            欢迎登录
          </h2>

          <div className="grid grid-cols-2 gap-3 mb-6">
            {roles.map(r => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRole(r.value)}
                className={`p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                  role === r.value
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-warm-100 hover:border-warm-200 bg-white'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  {r.value === 'manager' ? (
                    <UtensilsCrossed size={18} className={role === r.value ? 'text-primary-500' : 'text-warm-400'} />
                  ) : (
                    <ChefHat size={18} className={role === r.value ? 'text-primary-500' : 'text-warm-400'} />
                  )}
                  <span className={`font-medium ${role === r.value ? 'text-primary-600' : 'text-warm-700'}`}>
                    {r.label}
                  </span>
                </div>
                <p className="text-xs text-warm-400">{r.description}</p>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="用户名"
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder={role === 'manager' ? 'manager' : 'chef'}
              leftIcon={<User size={18} />}
              autoComplete="username"
            />

            <Input
              label="密码"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="请输入密码"
              leftIcon={<Lock size={18} />}
              autoComplete="current-password"
            />

            {error && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-red-600 text-sm">
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full"
            >
              登录系统
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-warm-100">
            <p className="text-center text-sm text-warm-500">
              演示账号：
              <br />
              店长：manager / 任意密码
              <br />
              后厨：chef / 任意密码
            </p>
          </div>
        </div>

        <p className="text-center text-white/60 text-sm mt-6">
          © 2024 味享餐饮管理系统
        </p>
      </div>
    </div>
  );
}
