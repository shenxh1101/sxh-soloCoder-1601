import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { useEffect } from 'react';
import { useAppStore } from '../../stores/useAppStore';

const pageTitles: Record<string, string> = {
  '/dishes': '菜品管理',
  '/sold-out': '沽清管理',
  '/timed': '定时上架',
  '/statistics': '数据统计',
  '/cost-cards': '成本卡管理',
};

export function MainLayout() {
  const location = useLocation();
  const { checkAuth, fetchCategories } = useAppStore();

  useEffect(() => {
    checkAuth();
    fetchCategories();
  }, []);

  const currentTitle = pageTitles[location.pathname] || '菜品管理';

  return (
    <div className="flex min-h-screen bg-warm-50">
      <Sidebar />
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <header className="bg-white border-b border-warm-100 px-8 py-5">
          <h1 className="text-2xl font-semibold text-warm-900 font-display">
            {currentTitle}
          </h1>
        </header>
        <div className="flex-1 p-8 overflow-auto scrollbar-thin">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
