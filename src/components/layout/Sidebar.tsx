import { NavLink, useNavigate } from 'react-router-dom';
import { 
  UtensilsCrossed, 
  XCircle, 
  Clock, 
  BarChart3, 
  Calculator,
  LogOut,
  ChefHat
} from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { cn } from '../../lib/utils';

const menuItems = [
  { path: '/dishes', label: '菜品管理', icon: UtensilsCrossed, roles: ['manager', 'chef'] },
  { path: '/sold-out', label: '沽清管理', icon: XCircle, roles: ['manager', 'chef'] },
  { path: '/timed', label: '定时上架', icon: Clock, roles: ['manager'] },
  { path: '/statistics', label: '数据统计', icon: BarChart3, roles: ['manager'] },
  { path: '/cost-cards', label: '成本卡管理', icon: Calculator, roles: ['manager'] },
];

export function Sidebar() {
  const navigate = useNavigate();
  const { user, logout } = useAppStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const visibleItems = menuItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  return (
    <aside className="w-64 bg-gradient-to-b from-warm-900 to-warm-800 min-h-screen flex flex-col">
      <div className="p-6 border-b border-warm-700/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center shadow-warm">
            <ChefHat className="text-white" size={24} />
          </div>
          <div>
            <h1 className="font-display text-xl text-white font-semibold">味享餐饮</h1>
            <p className="text-warm-400 text-xs">菜品管理系统</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {visibleItems.map(item => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200',
                isActive
                  ? 'bg-primary-500 text-white shadow-warm'
                  : 'text-warm-300 hover:bg-warm-700/50 hover:text-white'
              )}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-warm-700/50">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center">
            <span className="text-primary-400 font-semibold">
              {user?.name?.charAt(0) || 'U'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-medium truncate">{user?.name}</p>
            <p className="text-warm-400 text-xs">
              {user?.role === 'manager' ? '门店经理' : '后厨人员'}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-warm-300 hover:bg-warm-700/50 hover:text-white transition-all duration-200"
        >
          <LogOut size={18} />
          <span className="font-medium">退出登录</span>
        </button>
      </div>
    </aside>
  );
}
