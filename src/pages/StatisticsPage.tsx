import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  ShoppingCart, 
  DollarSign, 
  UtensilsCrossed,
  Clock,
  XCircle,
  RotateCcw
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useAppStore } from '../stores/useAppStore';
import type { SoldOutRecord } from '../../../shared/types';

export function StatisticsPage() {
  const { salesStats, fetchSalesStats, fetchSoldOutRecords, soldOutRecords: storeSoldOut } = useAppStore();
  
  const [soldOutRecords, setSoldOutRecords] = useState<SoldOutRecord[]>([]);

  useEffect(() => {
    fetchSalesStats();
    loadSoldOutRecords();
  }, []);

  const loadSoldOutRecords = async () => {
    const records = await fetchSoldOutRecords();
    setSoldOutRecords(records);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
    }).format(amount);
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  const statCards = [
    {
      title: '今日营业额',
      value: salesStats?.totalSales ? formatCurrency(salesStats.totalSales) : '¥0.00',
      icon: DollarSign,
      color: 'primary',
      bgColor: 'bg-primary-100',
      textColor: 'text-primary-500',
    },
    {
      title: '订单数',
      value: salesStats?.totalOrders || 0,
      icon: ShoppingCart,
      color: 'success',
      bgColor: 'bg-emerald-100',
      textColor: 'text-emerald-600',
    },
    {
      title: '销售菜品数',
      value: salesStats?.dishSales.reduce((sum, d) => sum + d.quantity, 0) || 0,
      icon: UtensilsCrossed,
      color: 'warning',
      bgColor: 'bg-amber-100',
      textColor: 'text-amber-600',
    },
    {
      title: '沽清菜品',
      value: storeSoldOut.length,
      icon: XCircle,
      color: 'danger',
      bgColor: 'bg-red-100',
      textColor: 'text-red-500',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="animate-slide-up">
              <Card.Body className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl ${stat.bgColor} flex items-center justify-center`}>
                  <Icon className={stat.textColor} size={28} />
                </div>
                <div>
                  <p className="text-warm-500 text-sm">{stat.title}</p>
                  <p className="text-2xl font-bold text-warm-900 font-display">
                    {stat.value}
                  </p>
                </div>
              </Card.Body>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <Card.Header>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-warm-900">菜品销量排行</h3>
              <Badge variant="primary">今日</Badge>
            </div>
          </Card.Header>
          <Card.Body>
            {salesStats?.dishSales && salesStats.dishSales.length > 0 ? (
              <div className="space-y-4">
                {salesStats.dishSales.slice(0, 8).map((item, index) => {
                  const maxAmount = Math.max(...salesStats.dishSales.map(d => d.amount));
                  const percentage = (item.amount / maxAmount) * 100;
                  
                  return (
                    <div key={item.dishId} className="flex items-center gap-4">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        index < 3 ? 'bg-primary-500 text-white' : 'bg-warm-100 text-warm-600'
                      }`}>
                        {index + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-warm-900 truncate">{item.dishName}</span>
                          <span className="text-sm text-warm-600 font-medium">{item.quantity} 份</span>
                        </div>
                        <div className="h-2 bg-warm-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-primary-400 to-primary-500 rounded-full transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                      <span className="text-primary-500 font-semibold min-w-[80px] text-right">
                        ¥{item.amount.toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 text-center text-warm-400">
                <TrendingUp size={40} className="mx-auto mb-2 opacity-50" />
                <p>暂无销售数据</p>
              </div>
            )}
          </Card.Body>
        </Card>

        <div className="space-y-6">
          <Card>
            <Card.Header>
              <h3 className="font-semibold text-warm-900">分类销售占比</h3>
            </Card.Header>
            <Card.Body>
              {salesStats?.categorySales && salesStats.categorySales.length > 0 ? (
                <div className="space-y-3">
                  {salesStats.categorySales.map(cat => {
                    const total = salesStats.categorySales.reduce((sum, c) => sum + c.amount, 0);
                    const percentage = total > 0 ? (cat.amount / total) * 100 : 0;
                    
                    return (
                      <div key={cat.categoryId}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-warm-700">{cat.categoryName}</span>
                          <span className="text-sm font-medium text-warm-900">
                            {percentage.toFixed(1)}%
                          </span>
                        </div>
                        <div className="h-2 bg-warm-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-6 text-center text-warm-400 text-sm">
                  暂无分类数据
                </div>
              )}
            </Card.Body>
          </Card>

          <Card>
            <Card.Header>
              <h3 className="font-semibold text-warm-900">今日沽清记录</h3>
            </Card.Header>
            <Card.Body>
              {storeSoldOut.length > 0 ? (
                <div className="space-y-3 max-h-64 overflow-y-auto scrollbar-thin pr-1">
                  {storeSoldOut.slice(0, 5).map(record => (
                    <div
                      key={record.id} className="flex items-center gap-3 py-2 border-b border-warm-50 last:border-0">
                      <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0">
                        <XCircle className="text-red-500" size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-warm-900 truncate">{record.dishName}</p>
                        <p className="text-xs text-warm-400">{record.reason || '原材料不足'}</p>
                      </div>
                      <div className="text-xs text-warm-400 flex items-center gap-1">
                        <Clock size={12} />
                        {formatTime(record.soldOutAt)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-6 text-center text-warm-400 text-sm">
                  今日暂无沽清记录
                </div>
              )}
            </Card.Body>
          </Card>
        </div>
      </div>

      <Card>
        <Card.Header>
          <h3 className="font-semibold text-warm-900">沽清历史记录</h3>
        </Card.Header>
        <Card.Body>
          {soldOutRecords.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-warm-100">
                    <th className="text-left py-3 px-4 text-sm font-medium text-warm-500">菜品名称</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-warm-500">状态</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-warm-500">原因</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-warm-500">操作人</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-warm-500">沽清时间</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-warm-500">恢复时间</th>
                  </tr>
                </thead>
                <tbody>
                  {soldOutRecords.map(record => (
                    <tr key={record.id} className="border-b border-warm-50 hover:bg-warm-50/50">
                      <td className="py-3 px-4 font-medium text-warm-900">{record.dishName}</td>
                      <td className="py-3 px-4">
                        {record.status === 'active' ? (
                          <Badge variant="danger">沽清中</Badge>
                        ) : (
                          <Badge variant="success">已恢复</Badge>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm text-warm-600">
                        {record.reason || '-'}
                      </td>
                      <td className="py-3 px-4 text-sm text-warm-600">
                        {record.operatorName || '-'}
                      </td>
                      <td className="py-3 px-4 text-sm text-warm-600">
                        {new Date(record.soldOutAt).toLocaleString('zh-CN')}
                      </td>
                      <td className="py-3 px-4 text-sm text-warm-600">
                        {record.restoredAt 
                          ? new Date(record.restoredAt).toLocaleString('zh-CN')
                          : '-'
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-8 text-center text-warm-400">
              <Clock size={36} className="mx-auto mb-2 opacity-50" />
              <p>暂无沽清历史记录</p>
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}
